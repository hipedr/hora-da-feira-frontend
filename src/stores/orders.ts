import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import type {
  Fulfillment,
  Order,
  OrderAddress,
  OrderCustomer,
  OrderItem,
  PaymentMethod,
} from '@/types'
import { brl } from '@/services/format'
import {
  formatOrderDate,
  isFinalStatus,
  nextStatus,
  statusDescription,
  statusLabels,
} from '@/services/orders'
import { useNotificationsStore } from './notifications'
import { useInsightsStore } from './insights'

const STORAGE_KEY = 'hdf.orders.v1'

export interface CreateOrderInput {
  items: OrderItem[]
  customer: OrderCustomer
  address: OrderAddress | null
  fulfillment: Fulfillment
  payment: PaymentMethod
  windowLabel: string
  pickupProducerId: string | null
  subtotal: number
  deliveryFee: number
  total: number
}

function load(): Order[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (order): order is Order =>
        typeof order?.id === 'string' &&
        typeof order?.createdAt === 'string' &&
        Array.isArray(order?.items) &&
        Array.isArray(order?.events),
    )
  } catch {
    return []
  }
}

export const useOrdersStore = defineStore('orders', () => {
  const notifications = useNotificationsStore()
  const insights = useInsightsStore()
  const orders = ref<Order[]>(load())

  watch(
    orders,
    (value) => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
      } catch {
        /* storage cheio ou bloqueado */
      }
    },
    { deep: true },
  )

  const sorted = computed(() =>
    [...orders.value].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  )

  const activeCount = computed(
    () => sorted.value.filter((order) => !isFinalStatus(order.status)).length,
  )

  const byId = (id: string) => orders.value.find((order) => order.id === id)

  function nextId(): string {
    const year = new Date().getFullYear()
    for (let attempt = 0; attempt < 40; attempt += 1) {
      const id = `HDF-${year}-${String(1000 + Math.floor(Math.random() * 9000))}`
      if (!orders.value.some((order) => order.id === id)) return id
    }
    return `HDF-${year}-${Date.now().toString().slice(-6)}`
  }

  function create(input: CreateOrderInput): Order {
    const id = nextId()
    const now = new Date().toISOString()
    const producerIds = [...new Set(input.items.map((item) => item.producerId))]
    const producerNames = [
      ...new Set(input.items.map((item) => item.producerName)),
    ]
    const order: Order = {
      id,
      createdAt: now,
      status: 'confirmed',
      fulfillment: input.fulfillment,
      payment: input.payment,
      windowLabel: input.windowLabel,
      customer: input.customer,
      address: input.address,
      pickupProducerId: input.pickupProducerId,
      producerIds,
      producerNames,
      items: input.items,
      subtotal: input.subtotal,
      deliveryFee: input.deliveryFee,
      total: input.total,
      events: [{ status: 'confirmed', at: now }],
    }
    orders.value = [order, ...orders.value]
    insights.recordOrder(order)
    notifications.add({
      title: 'Pedido confirmado',
      body: `Pedido #${id} registrado · ${brl(order.total)}. Acompanhe cada etapa.`,
      to: `/pedido/${id}`,
    })
    return order
  }

  function advance(id: string) {
    const order = byId(id)
    if (!order) return null
    const next = nextStatus(order)
    if (!next) return null
    order.status = next
    order.events.push({ status: next, at: new Date().toISOString() })
    notifications.add({
      title: statusLabels[next],
      body: `Pedido #${order.id}: ${statusDescription(next)}`,
      to: `/pedido/${order.id}`,
    })
    return next
  }

  function cancel(id: string) {
    const order = byId(id)
    if (!order || isFinalStatus(order.status)) return null
    order.status = 'cancelled'
    order.events.push({ status: 'cancelled', at: new Date().toISOString() })
    notifications.add({
      title: 'Pedido cancelado',
      body: `Pedido #${order.id} foi cancelado. Se precisar, é só falar com a gente.`,
      to: `/pedido/${order.id}`,
    })
    return 'cancelled' as const
  }

  return {
    orders,
    sorted,
    activeCount,
    byId,
    create,
    advance,
    cancel,
    formatOrderDate,
  }
})
