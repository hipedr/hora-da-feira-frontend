import { computed, ref, watch } from 'vue'
import { defineStore } from 'pinia'
import type { Address, Order, Product } from '@/types'
import type { SessionUser } from './auth'
import type {
  CategoryAffinity,
  ProducerAffinity,
  RecommendationSignals,
} from '@/services/recommendations'
import { initSqlite, isSqliteReady, persistNow, queryAll, run } from '@/services/sqlite'
import { useAuthStore } from './auth'
import { useCatalogStore } from './catalog'

const GUEST_ID = 'guest'
const MAX_EVENTS = 800

interface CountRow {
  orders: number
  items: number
  favorites: number
  searches: number
  interactions: number
}

interface IdRow {
  product_id: string
}

const AFFINITY_BY_CATEGORY = `
  SELECT category, SUM(score) AS score
  FROM (
    SELECT oi.category AS category, SUM(oi.qty) * 4.0 AS score
      FROM order_items oi WHERE oi.user_id = ? GROUP BY oi.category
    UNION ALL
    SELECT f.category, COUNT(*) * 3.0 AS score
      FROM favorites f WHERE f.user_id = ? GROUP BY f.category
    UNION ALL
    SELECT e.category, COUNT(*) * 2.0 AS score
      FROM events e WHERE e.user_id = ? AND e.kind = 'cart' GROUP BY e.category
    UNION ALL
    SELECT e.category, COUNT(*) * 1.0 AS score
      FROM events e WHERE e.user_id = ? AND e.kind = 'view' GROUP BY e.category
  )
  WHERE category <> ''
  GROUP BY category
  ORDER BY score DESC
`

const AFFINITY_BY_PRODUCER = `
  SELECT producer_id AS producerId, SUM(score) AS score
  FROM (
    SELECT oi.producer_id AS producer_id, SUM(oi.qty) * 4.0 AS score
      FROM order_items oi WHERE oi.user_id = ? GROUP BY oi.producer_id
    UNION ALL
    SELECT f.producer_id, COUNT(*) * 3.0 AS score
      FROM favorites f WHERE f.user_id = ? GROUP BY f.producer_id
    UNION ALL
    SELECT e.producer_id, COUNT(*) * 1.5 AS score
      FROM events e WHERE e.user_id = ? GROUP BY e.producer_id
  )
  WHERE producer_id <> ''
  GROUP BY producer_id
  ORDER BY score DESC
`

const RECENT_PURCHASES = `
  SELECT product_id
  FROM order_items
  WHERE user_id = ?
  GROUP BY product_id
  ORDER BY MAX(created_at) DESC
  LIMIT 8
`

const POPULAR_PRODUCTS = `
  SELECT product_id, SUM(score) AS score
  FROM (
    SELECT product_id, SUM(qty) * 4.0 AS score FROM order_items GROUP BY product_id
    UNION ALL
    SELECT product_id, COUNT(*) * 2.0 AS score FROM favorites GROUP BY product_id
    UNION ALL
    SELECT product_id, COUNT(*) * 1.0 AS score
      FROM events WHERE kind IN ('view', 'cart') GROUP BY product_id
  )
  GROUP BY product_id
  ORDER BY score DESC
  LIMIT 12
`

export type InsightsStatus = 'idle' | 'loading' | 'ready' | 'error'

export const useInsightsStore = defineStore('insights', () => {
  const auth = useAuthStore()
  const catalog = useCatalogStore()

  const status = ref<InsightsStatus>('idle')
  const error = ref('')
  const categoryAffinity = ref<CategoryAffinity[]>([])
  const producerAffinity = ref<ProducerAffinity[]>([])
  const recentProductIds = ref<string[]>([])
  const popularProductIds = ref<string[]>([])
  const stats = ref<CountRow>({
    orders: 0,
    items: 0,
    favorites: 0,
    searches: 0,
    interactions: 0,
  })

  const ready = computed(() => status.value === 'ready')
  const userId = computed(() => auth.user?.id ?? GUEST_ID)
  const pending: Array<() => void> = []

  function whenReady(action: () => void) {
    if (isSqliteReady()) action()
    else if (status.value !== 'error') pending.push(action)
  }

  const signals = computed<RecommendationSignals>(() => ({
    categoryAffinity: categoryAffinity.value,
    producerAffinity: producerAffinity.value,
    popularProductIds: popularProductIds.value,
    favoriteIds: [],
    cartIds: [],
  }))

  function refresh() {
    if (!isSqliteReady()) return
    const uid = userId.value
    try {
      categoryAffinity.value = queryAll<CategoryAffinity>(AFFINITY_BY_CATEGORY, [uid, uid, uid, uid])
      producerAffinity.value = queryAll<ProducerAffinity>(AFFINITY_BY_PRODUCER, [uid, uid, uid])
      recentProductIds.value = queryAll<IdRow>(RECENT_PURCHASES, [uid]).map((row) => row.product_id)
      popularProductIds.value = queryAll<IdRow>(POPULAR_PRODUCTS).map((row) => row.product_id)
      const [counts] = queryAll<CountRow>(
        `SELECT
          (SELECT COUNT(*) FROM orders WHERE user_id = ?) AS orders,
          (SELECT COALESCE(SUM(qty), 0) FROM order_items WHERE user_id = ?) AS items,
          (SELECT COUNT(*) FROM favorites WHERE user_id = ?) AS favorites,
          (SELECT COUNT(*) FROM searches WHERE user_id = ?) AS searches,
          (SELECT COUNT(*) FROM events WHERE user_id = ?) AS interactions`,
        [uid, uid, uid, uid, uid],
      )
      if (counts) stats.value = counts
    } catch (cause) {
      console.warn('[insights] não foi possível consultar o SQLite', cause)
    }
  }

  function upsertUser(user: SessionUser) {
    run(
      `INSERT INTO users (id, name, email, role, created_at)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(id) DO UPDATE SET name = excluded.name, email = excluded.email, role = excluded.role`,
      [user.id, user.name, user.email, user.role, new Date().toISOString()],
    )
  }

  /** Ao entrar, o histórico anônimo do aparelho passa a ser do usuário. */
  function adoptGuestActivity(userIdValue: string) {
    const tables = [
      'UPDATE OR IGNORE favorites SET user_id = ? WHERE user_id = ?',
      'UPDATE OR IGNORE orders SET user_id = ? WHERE user_id = ?',
      'UPDATE order_items SET user_id = ? WHERE user_id = ?',
      'UPDATE searches SET user_id = ? WHERE user_id = ?',
      'UPDATE events SET user_id = ? WHERE user_id = ?',
      'UPDATE OR IGNORE addresses SET user_id = ? WHERE user_id = ?',
    ]
    for (const statement of tables) run(statement, [userIdValue, GUEST_ID])
  }

  function insertOrder(order: Order, ownerId: string) {
    run('INSERT OR IGNORE INTO orders (id, user_id, total, created_at) VALUES (?, ?, ?, ?)', [
      order.id,
      ownerId,
      order.total,
      order.createdAt,
    ])
    for (const item of order.items) {
      const product = catalog.productById(item.productId)
      run(
        `INSERT OR IGNORE INTO order_items
          (order_id, user_id, product_id, category, producer_id, qty, price, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          order.id,
          ownerId,
          item.productId,
          product?.category ?? '',
          item.producerId,
          item.qty,
          item.price,
          order.createdAt,
        ],
      )
    }
  }

  /** Importa o que já estava no localStorage para o banco na primeira carga. */
  function importLocalData(ownerId: string) {
    try {
      const rawOrders = localStorage.getItem('hdf.orders.v1')
      const orders = rawOrders ? (JSON.parse(rawOrders) as Order[]) : []
      if (Array.isArray(orders)) {
        for (const order of orders) {
          if (order?.id && Array.isArray(order.items)) insertOrder(order, ownerId)
        }
      }
    } catch {
      /* dados antigos inválidos */
    }

    try {
      const rawProfile = localStorage.getItem('hdf.profile.v1')
      const profile = rawProfile
        ? (JSON.parse(rawProfile) as { favorites?: string[]; addresses?: Address[] })
        : null
      if (profile) {
        for (const productId of profile.favorites ?? []) {
          const product = catalog.productById(productId)
          if (product) insertFavorite(product, ownerId)
        }
        if (Array.isArray(profile.addresses)) syncAddresses(profile.addresses, ownerId)
      }
    } catch {
      /* dados antigos inválidos */
    }
  }

  async function initialize() {
    if (status.value === 'loading' || status.value === 'ready') return
    status.value = 'loading'
    error.value = ''
    try {
      await initSqlite()
      if (auth.user) upsertUser(auth.user)
      importLocalData(userId.value)
      refresh()
      status.value = 'ready'
      persistNow()
      for (const action of pending.splice(0)) action()
    } catch (cause) {
      status.value = 'error'
      error.value = 'Não foi possível abrir o banco local de recomendações.'
      console.warn('[insights] SQLite indisponível', cause)
    }
  }

  function insertFavorite(product: Product, ownerId: string) {
    run(
      `INSERT OR REPLACE INTO favorites (user_id, product_id, category, producer_id, created_at)
       VALUES (?, ?, ?, ?, ?)`,
      [ownerId, product.id, product.category, product.producerId, new Date().toISOString()],
    )
  }

  function setFavorite(productId: string) {
    if (!isSqliteReady()) return
    const product = catalog.productById(productId)
    if (!product) return
    run('DELETE FROM favorites WHERE user_id = ? AND product_id = ?', [userId.value, productId])
    insertFavorite(product, userId.value)
    refresh()
  }

  function unsetFavorite(productId: string) {
    if (!isSqliteReady()) return
    run('DELETE FROM favorites WHERE user_id = ? AND product_id = ?', [userId.value, productId])
    refresh()
  }

  function recordOrder(order: Order) {
    if (!isSqliteReady()) return
    insertOrder(order, userId.value)
    refresh()
  }

  function trackView(product: Product) {
    whenReady(() => insertEvent('view', product))
  }

  function trackCart(product: Product) {
    whenReady(() => insertEvent('cart', product))
  }

  function insertEvent(kind: 'view' | 'cart', product: Product) {
    if (!isSqliteReady()) return
    run(
      `INSERT INTO events (user_id, kind, product_id, category, producer_id, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [userId.value, kind, product.id, product.category, product.producerId, new Date().toISOString()],
    )
    run(
      `DELETE FROM events
       WHERE user_id = ?
         AND id NOT IN (SELECT id FROM events WHERE user_id = ? ORDER BY id DESC LIMIT ?)`,
      [userId.value, userId.value, MAX_EVENTS],
    )
    refresh()
  }

  function trackSearch(term: string, results: number) {
    whenReady(() => {
      const value = term.trim().slice(0, 80)
      if (value.length < 2) return
      run('INSERT INTO searches (user_id, term, results, created_at) VALUES (?, ?, ?, ?)', [
        userId.value,
        value,
        results,
        new Date().toISOString(),
      ])
      run(
        `DELETE FROM searches
         WHERE user_id = ?
           AND id NOT IN (SELECT id FROM searches WHERE user_id = ? ORDER BY id DESC LIMIT 200)`,
        [userId.value, userId.value],
      )
      refresh()
    })
  }

  function syncAddresses(addresses: Address[], ownerId = userId.value) {
    if (!isSqliteReady()) return
    run('DELETE FROM addresses WHERE user_id = ?', [ownerId])
    for (const address of addresses) {
      run(
        `INSERT INTO addresses
          (user_id, id, label, cep, street, number, complement, city, state, is_default)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          ownerId,
          address.id,
          address.label,
          address.cep,
          address.street,
          address.number,
          address.complement,
          address.city,
          address.state,
          address.isDefault ? 1 : 0,
        ],
      )
    }
  }

  /** Número de interações que alimentam as recomendações, para a UI. */
  const signalCount = computed(
    () =>
      stats.value.items +
      stats.value.favorites +
      stats.value.searches +
      stats.value.interactions,
  )

  watch(
    () => auth.user,
    (user) => {
      if (!isSqliteReady()) return
      if (user) {
        upsertUser(user)
        adoptGuestActivity(user.id)
      }
      refresh()
    },
  )

  return {
    status,
    ready,
    error,
    categoryAffinity,
    producerAffinity,
    recentProductIds,
    popularProductIds,
    stats,
    signalCount,
    signals,
    userId,
    initialize,
    refresh,
    recordOrder,
    setFavorite,
    unsetFavorite,
    trackView,
    trackCart,
    trackSearch,
    syncAddresses,
  }
})
