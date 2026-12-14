import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import type {
  Basket,
  CategorySlug,
  Order,
  OrderItem,
  OrderStatus,
  Producer,
  Product,
} from '@/types'
import { photo, type PhotoKey } from '@/mocks/images'
import { nextStatus } from '@/services/orders'
import { useCatalogStore } from './catalog'
import { useOrdersStore } from './orders'

const PRODUCER_ID = 'f01'
const STORAGE_KEY = 'hdf.producer.v1'

interface ProductPatch {
  price?: number
  stock?: number
  active?: boolean
}

interface ProducerState {
  patches: Record<string, ProductPatch>
  customProducts: Product[]
  pausedBaskets: string[]
  customBaskets: Basket[]
  profile: Partial<Producer> | null
  seededOrders: Order[]
  availability: ProducerAvailability | null
}

const emptyState: ProducerState = {
  patches: {},
  customProducts: [],
  pausedBaskets: [],
  customBaskets: [],
  profile: null,
  seededOrders: [],
  availability: null,
}

function slugify(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

function load(): ProducerState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return emptyState
    const parsed = JSON.parse(raw) as Partial<ProducerState>
    return {
      patches: parsed.patches && typeof parsed.patches === 'object' ? parsed.patches : {},
      customProducts: Array.isArray(parsed.customProducts) ? parsed.customProducts : [],
      pausedBaskets: Array.isArray(parsed.pausedBaskets) ? parsed.pausedBaskets : [],
      customBaskets: Array.isArray(parsed.customBaskets) ? parsed.customBaskets : [],
      profile: parsed.profile ?? null,
      seededOrders: Array.isArray(parsed.seededOrders) ? parsed.seededOrders : [],
      availability:
        parsed.availability && typeof parsed.availability === 'object'
          ? { ...defaultAvailability, ...parsed.availability }
          : null,
    }
  } catch {
    return emptyState
  }
}

const categoryImage: Record<CategorySlug, PhotoKey> = {
  hortalicas: 'lettuce',
  frutas: 'strawberries',
  'ovos-laticinios': 'eggs',
  padaria: 'bread',
  graos: 'rice',
  doces: 'honey',
  'flores-mudas': 'flowers',
  bebidas: 'juice',
}

function buildSeedOrders(catalog: ReturnType<typeof useCatalogStore>): Order[] {
  const preset = catalog.allProducts.filter((product) => product.producerId === PRODUCER_ID)
  if (preset.length < 3) return []

  const producer = catalog.producerById(PRODUCER_ID)
  const producerName = producer?.name ?? 'Sítio Boa Terra'
  const year = new Date().getFullYear()

  const daysAgo = (days: number, hour: number) => {
    const date = new Date()
    date.setDate(date.getDate() - days)
    date.setHours(hour, 15, 0, 0)
    return date.toISOString()
  }
  const plusHours = (iso: string, hours: number) =>
    new Date(new Date(iso).getTime() + hours * 60 * 60 * 1000).toISOString()

  const item = (index: number, qty: number): OrderItem => {
    const product = preset[index % preset.length]!
    return {
      productId: product.id,
      name: product.name,
      unit: product.unit,
      price: product.price,
      qty,
      image: product.image,
      producerId: product.producerId,
      producerName,
    }
  }

  const make = (options: {
    id: string
    createdAt: string
    status: OrderStatus
    fulfillment: 'delivery' | 'pickup'
    customer: { name: string; email: string; phone: string }
    items: OrderItem[]
    completed?: boolean
  }): Order => {
    const subtotal = options.items.reduce((sum, entry) => sum + entry.price * entry.qty, 0)
    const deliveryFee = options.fulfillment === 'delivery' ? (producer?.deliveryFee ?? 5.9) : 0
    const flow: OrderStatus[] =
      options.fulfillment === 'pickup'
        ? ['confirmed', 'preparing', 'ready', 'picked_up']
        : ['confirmed', 'preparing', 'dispatched', 'delivered']
    const events = flow.map((status, index) => ({
      status,
      at: index === 0 ? options.createdAt : plusHours(options.createdAt, index * 2),
    }))
    return {
      id: options.id,
      createdAt: options.createdAt,
      status: options.status,
      fulfillment: options.fulfillment,
      payment: 'pix',
      windowLabel: 'Quinta, 8h às 12h',
      customer: options.customer,
      address:
        options.fulfillment === 'delivery'
          ? {
              cep: '01310-100',
              street: 'Avenida Paulista',
              number: '1000',
              complement: 'Apto 42',
              city: 'São Paulo',
              state: 'SP',
            }
          : null,
      pickupProducerId: options.fulfillment === 'pickup' ? PRODUCER_ID : null,
      producerIds: [PRODUCER_ID],
      producerNames: [producerName],
      items: options.items,
      subtotal,
      deliveryFee,
      total: subtotal + deliveryFee,
      events,
    }
  }

  return [
    make({
      id: `HDF-${year}-1044`,
      createdAt: daysAgo(0, 9),
      status: 'confirmed',
      fulfillment: 'delivery',
      customer: { name: 'Carla Mendes', email: 'carla@exemplo.com', phone: '(11) 98888-1122' },
      items: [item(0, 2), item(3, 1)],
    }),
    make({
      id: `HDF-${year}-1043`,
      createdAt: daysAgo(0, 8),
      status: 'preparing',
      fulfillment: 'pickup',
      customer: { name: 'Bruno Lima', email: 'bruno@exemplo.com', phone: '(11) 97777-3344' },
      items: [item(1, 1), item(2, 2)],
    }),
    make({
      id: `HDF-${year}-1045`,
      createdAt: daysAgo(0, 7),
      status: 'preparing',
      fulfillment: 'delivery',
      customer: { name: 'Paula Reis', email: 'paula@exemplo.com', phone: '(11) 93333-2211' },
      items: [item(0, 2), item(2, 1), item(4, 1)],
    }),
    make({
      id: `HDF-${year}-1046`,
      createdAt: daysAgo(0, 7),
      status: 'preparing',
      fulfillment: 'delivery',
      customer: { name: 'Tiago Nunes', email: 'tiago@exemplo.com', phone: '(11) 92222-1100' },
      items: [item(1, 1), item(3, 2)],
    }),
    make({
      id: `HDF-${year}-1042`,
      createdAt: daysAgo(2, 10),
      status: 'delivered',
      fulfillment: 'delivery',
      customer: { name: 'Ana Souza', email: 'ana@exemplo.com', phone: '(11) 96666-5566' },
      items: [item(0, 1), item(4, 1)],
    }),
    make({
      id: `HDF-${year}-1040`,
      createdAt: daysAgo(3, 9),
      status: 'delivered',
      fulfillment: 'delivery',
      customer: { name: 'Diego Matos', email: 'diego@exemplo.com', phone: '(11) 95555-7788' },
      items: [item(2, 2), item(3, 1)],
    }),
    make({
      id: `HDF-${year}-1038`,
      createdAt: daysAgo(5, 11),
      status: 'delivered',
      fulfillment: 'pickup',
      customer: { name: 'Fernanda Alves', email: 'fernanda@exemplo.com', phone: '(11) 94444-9900' },
      items: [item(1, 2)],
    }),
  ]
}

export interface ProductDraft {
  name: string
  category: CategorySlug
  price: number
  unit: string
  stock: number
  organic: boolean
  harvest: string
  description: string
  tags: string[]
}

export interface BasketDraft {
  name: string
  price: number
  serves: string
  frequency: string
  items: string[]
  maxSubscribers: number
}

export interface ProducerAvailability {
  deliveryDays: number[]
  windows: string[]
  harvestDays: number[]
  maxOrdersPerDay: number
  paused: boolean
  vacationFrom: string
  vacationUntil: string
  notes: string
}

export const defaultAvailability: ProducerAvailability = {
  deliveryDays: [2, 4],
  windows: ['08:00–12:00', '13:00–18:00'],
  harvestDays: [1, 3],
  maxOrdersPerDay: 40,
  paused: false,
  vacationFrom: '',
  vacationUntil: '',
  notes: '',
}

export const useProducerStore = defineStore('producer', () => {
  const catalog = useCatalogStore()
  const orders = useOrdersStore()
  const stored = load()

  const patches = ref<Record<string, ProductPatch>>(stored.patches)
  const customProducts = ref<Product[]>(stored.customProducts)
  const pausedBaskets = ref<string[]>(stored.pausedBaskets)
  const customBaskets = ref<Basket[]>(stored.customBaskets)
  const profile = ref<Partial<Producer> | null>(stored.profile)
  const availability = ref<ProducerAvailability>(stored.availability ?? { ...defaultAvailability })
  const seededOrders = ref<Order[]>(stored.seededOrders.length ? stored.seededOrders : buildSeedOrders(catalog))

  // Reaplica no catálogo o que foi salvo em uma sessão anterior.
  for (const [id, patch] of Object.entries(patches.value)) {
    const product = catalog.allProducts.find((entry) => entry.id === id)
    if (!product) continue
    if (patch.price !== undefined) product.price = patch.price
    if (patch.stock !== undefined) product.stock = patch.stock
    if (patch.active !== undefined) product.active = patch.active
  }
  for (const product of customProducts.value) {
    if (!catalog.allProducts.some((entry) => entry.id === product.id)) {
      catalog.allProducts.push(product)
    }
  }
  for (const basket of customBaskets.value) {
    if (!catalog.allBaskets.some((entry) => entry.id === basket.id)) {
      catalog.allBaskets.push(basket)
    }
  }
  if (profile.value) {
    const target = catalog.allProducers.find((entry) => entry.id === PRODUCER_ID)
    if (target) Object.assign(target, profile.value)
  }

  const producer = computed(() => {
    const base = catalog.producerById(PRODUCER_ID)
    if (!base) return undefined
    return { ...base, ...profile.value }
  })

  const products = computed(() =>
    catalog.allProducts
      .filter((product) => product.producerId === PRODUCER_ID)
      .map((product) => ({
        ...product,
        active: product.active !== false,
      }))
      .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')),
  )

  const lowStock = computed(() => products.value.filter((product) => product.stock <= 8))

  const baskets = computed(() =>
    catalog.allBaskets
      .filter((basket) => basket.producerId === PRODUCER_ID)
      .map((basket) => ({ ...basket, paused: pausedBaskets.value.includes(basket.id) })),
  )

  const allOrders = computed(() => {
    const external = orders.orders.filter((order) => order.producerIds.includes(PRODUCER_ID))
    return [...seededOrders.value, ...external].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  })

  const queue = computed(() =>
    allOrders.value.filter((order) => ['confirmed', 'preparing'].includes(order.status)),
  )

  const todayOrders = computed(() => {
    const today = new Date().toDateString()
    return allOrders.value.filter((order) => new Date(order.createdAt).toDateString() === today)
  })

  const revenue = computed(() =>
    allOrders.value
      .filter((order) => order.status !== 'cancelled')
      .reduce((sum, order) => sum + order.total, 0),
  )

  const todayRevenue = computed(() =>
    todayOrders.value
      .filter((order) => order.status !== 'cancelled')
      .reduce((sum, order) => sum + order.total, 0),
  )

  const averageTicket = computed(() => {
    const paid = allOrders.value.filter((order) => order.status !== 'cancelled')
    if (!paid.length) return 0
    return paid.reduce((sum, order) => sum + order.total, 0) / paid.length
  })

  const salesByDay = computed(() => {
    const days: Array<{ label: string; total: number }> = []
    for (let offset = 6; offset >= 0; offset -= 1) {
      const date = new Date()
      date.setDate(date.getDate() - offset)
      const label = new Intl.DateTimeFormat('pt-BR', { weekday: 'short' })
        .format(date)
        .replace('.', '')
      const total = allOrders.value
        .filter(
          (order) =>
            order.status !== 'cancelled' &&
            new Date(order.createdAt).toDateString() === date.toDateString(),
        )
        .reduce((sum, order) => sum + order.total, 0)
      days.push({ label, total })
    }
    return days
  })

  const ordersById = (id: string) => allOrders.value.find((order) => order.id === id)

  function updateProduct(id: string, patch: ProductPatch) {
    patches.value = { ...patches.value, [id]: { ...patches.value[id], ...patch } }
    const product = catalog.allProducts.find((entry) => entry.id === id)
    if (!product) return
    if (patch.price !== undefined) product.price = patch.price
    if (patch.stock !== undefined) product.stock = patch.stock
    if (patch.active !== undefined) product.active = patch.active
  }

  function toggleProduct(id: string) {
    const current = patches.value[id]?.active
    const product = catalog.allProducts.find((entry) => entry.id === id)
    updateProduct(id, { active: !(current ?? product?.active ?? true) })
  }

  function setProductsActive(ids: string[], active: boolean) {
    if (!ids.length) return
    const next = { ...patches.value }
    for (const id of ids) next[id] = { ...next[id], active }
    patches.value = next
    for (const id of ids) {
      const product = catalog.allProducts.find((entry) => entry.id === id)
      if (product) product.active = active
    }
  }

  function createProduct(draft: ProductDraft): Product {
    const baseSlug = slugify(draft.name) || `produto-${Date.now()}`
    const slug = catalog.allProducts.some((entry) => entry.slug === baseSlug)
      ? `${baseSlug}-${Date.now().toString().slice(-4)}`
      : baseSlug
    const product: Product = {
      id: `pc-${Date.now()}`,
      slug,
      name: draft.name,
      category: draft.category,
      producerId: PRODUCER_ID,
      price: draft.price,
      unit: draft.unit,
      organic: draft.organic,
      stock: draft.stock,
      rating: 5,
      reviewCount: 0,
      image: photo(categoryImage[draft.category] ?? 'veggies', 800),
      harvest: draft.harvest,
      description:
        draft.description ||
        `${draft.name} cultivado por ${producer.value?.name ?? 'produtor local'} em ${producer.value?.city ?? 'São Paulo'}.`,
      tags: draft.tags,
      active: true,
    }
    catalog.allProducts.push(product)
    customProducts.value = [...customProducts.value, product]
    return product
  }

  function updateProductDetails(id: string, draft: ProductDraft) {
    const product = catalog.allProducts.find((entry) => entry.id === id)
    if (!product) return
    const oldName = product.name
    Object.assign(product, {
      name: draft.name,
      category: draft.category,
      price: draft.price,
      unit: draft.unit,
      organic: draft.organic,
      stock: draft.stock,
      harvest: draft.harvest,
      description: draft.description,
      tags: draft.tags,
    })
    if (draft.name !== oldName) product.slug = slugify(draft.name) || product.slug
    product.image = photo(categoryImage[draft.category] ?? 'veggies', 800)
    patches.value = {
      ...patches.value,
      [id]: { ...patches.value[id], price: draft.price, stock: draft.stock },
    }
    customProducts.value = customProducts.value.map((entry) =>
      entry.id === id ? { ...product } : entry,
    )
  }

  function toggleBasket(id: string) {
    pausedBaskets.value = pausedBaskets.value.includes(id)
      ? pausedBaskets.value.filter((entry) => entry !== id)
      : [...pausedBaskets.value, id]
  }

  function createBasket(draft: BasketDraft): Basket {
    const basket: Basket = {
      id: `bc-${Date.now()}`,
      slug: slugify(draft.name) || `cesta-${Date.now()}`,
      name: draft.name,
      producerId: PRODUCER_ID,
      price: draft.price,
      serves: draft.serves,
      frequency: draft.frequency,
      items: draft.items,
      image: photo('veggies', 900),
      subscribers: 0,
      maxSubscribers: draft.maxSubscribers,
    }
    catalog.allBaskets.push(basket)
    customBaskets.value = [...customBaskets.value, basket]
    return basket
  }

  function saveProfile(patch: Partial<Producer>) {
    profile.value = { ...profile.value, ...patch }
    const target = catalog.allProducers.find((entry) => entry.id === PRODUCER_ID)
    if (target) Object.assign(target, patch)
  }

  function saveAvailability(patch: Partial<ProducerAvailability>) {
    availability.value = { ...availability.value, ...patch }
  }

  function advanceOrder(id: string) {
    const local = seededOrders.value.find((order) => order.id === id)
    if (local) {
      const next = nextStatus(local)
      if (!next) return null
      local.status = next
      local.events.push({ status: next, at: new Date().toISOString() })
      return next
    }
    return orders.advance(id)
  }

  function cancelOrder(id: string) {
    const local = seededOrders.value.find((order) => order.id === id)
    if (local) {
      local.status = 'cancelled'
      local.events.push({ status: 'cancelled', at: new Date().toISOString() })
      return 'cancelled'
    }
    return orders.cancel(id)
  }

  watch(
    [patches, customProducts, pausedBaskets, customBaskets, profile, seededOrders, availability],
    () => {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            patches: patches.value,
            customProducts: customProducts.value,
            pausedBaskets: pausedBaskets.value,
            customBaskets: customBaskets.value,
            profile: profile.value,
            seededOrders: seededOrders.value,
            availability: availability.value,
          }),
        )
      } catch {
        /* storage cheio ou bloqueado */
      }
    },
    { deep: true },
  )

  return {
    producerId: PRODUCER_ID,
    producer,
    products,
    lowStock,
    baskets,
    availability,
    allOrders,
    queue,
    todayOrders,
    revenue,
    todayRevenue,
    averageTicket,
    salesByDay,
    ordersById,
    updateProduct,
    toggleProduct,
    setProductsActive,
    createProduct,
    updateProductDetails,
    toggleBasket,
    createBasket,
    saveProfile,
    saveAvailability,
    advanceOrder,
    cancelOrder,
  }
})
