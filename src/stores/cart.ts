import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import type { CartLine } from '@/types'
import { useCatalogStore } from './catalog'
import { useInsightsStore } from './insights'

const STORAGE_KEY = 'hdf.cart.v1'

function load(): CartLine[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (line): line is CartLine =>
        typeof line?.productId === 'string' && typeof line?.qty === 'number' && line.qty > 0,
    )
  } catch {
    return []
  }
}

export const useCartStore = defineStore('cart', () => {
  const catalog = useCatalogStore()
  const insights = useInsightsStore()
  const lines = ref<CartLine[]>(load())

  watch(
    lines,
    (value) => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
      } catch {
        /* storage cheio ou bloqueado */
      }
    },
    { deep: true },
  )

  const items = computed(() =>
    lines.value
      .map((line) => {
        const product = catalog.productById(line.productId)
        return product ? { product, qty: line.qty, total: product.price * line.qty } : null
      })
      .filter((item): item is NonNullable<typeof item> => item !== null),
  )

  const count = computed(() => lines.value.reduce((sum, line) => sum + line.qty, 0))

  const subtotal = computed(() =>
    items.value.reduce((sum, item) => sum + item.total, 0),
  )

  const producerCount = computed(
    () => new Set(items.value.map((item) => item.product.producerId)).size,
  )

  const deliveryFee = computed(() => {
    if (items.value.length === 0) return 0
    const fees = items.value.map((item) => catalog.producerById(item.product.producerId)?.deliveryFee ?? 0)
    return Math.max(...fees)
  })

  function add(productId: string, qty = 1) {
    const existing = lines.value.find((line) => line.productId === productId)
    if (existing) {
      existing.qty += qty
    } else {
      lines.value.push({ productId, qty })
    }
    const product = catalog.productById(productId)
    if (product) insights.trackCart(product)
  }

  function setQty(productId: string, qty: number) {
    if (qty <= 0) {
      remove(productId)
      return
    }
    const line = lines.value.find((item) => item.productId === productId)
    if (line) line.qty = qty
  }

  function remove(productId: string) {
    lines.value = lines.value.filter((line) => line.productId !== productId)
  }

  function clear() {
    lines.value = []
  }

  return {
    lines,
    items,
    count,
    subtotal,
    deliveryFee,
    producerCount,
    add,
    setQty,
    remove,
    clear,
  }
})
