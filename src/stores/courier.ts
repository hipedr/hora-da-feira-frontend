import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import type { Order } from '@/types'
import { buyerPoint, producerPoint, type GeoPoint } from '@/mocks/geo'
import { useCatalogStore } from './catalog'
import { useOrdersStore } from './orders'
import { useProducerStore } from './producer'

const STORAGE_KEY = 'hdf.courier.v1'

export type CourierVehicle = 'Moto' | 'Bicicleta' | 'Carro'

export interface CourierProfile {
  name: string
  phone: string
  city: string
  state: string
  vehicle: CourierVehicle
  plate: string
  radiusKm: number
  available: boolean
}

export interface CompletedRun {
  id: string
  orderId: string
  customer: string
  payout: number
  distanceKm: number
  completedAt: string
}

export interface CourierRun {
  orderId: string
  order: Order
  producerId: string
  producerName: string
  pickup: GeoPoint
  dropoff: GeoPoint
  distanceKm: number
  payout: number
  itemsCount: number
}

interface CourierState {
  activeOrderId: string | null
  completed: CompletedRun[]
  profile: CourierProfile
}

const defaultProfile: CourierProfile = {
  name: 'Diego Matos',
  phone: '(11) 97777-3344',
  city: 'São Paulo',
  state: 'SP',
  vehicle: 'Moto',
  plate: 'FDR-2A18',
  radiusKm: 25,
  available: true,
}

function daysAgo(days: number, hour: number) {
  const date = new Date()
  date.setDate(date.getDate() - days)
  date.setHours(hour, 30, 0, 0)
  return date.toISOString()
}

function seedCompleted(): CompletedRun[] {
  const year = new Date().getFullYear()
  return [
    {
      id: 'cr-demo-1',
      orderId: `HDF-${year}-1037`,
      customer: 'Helena Prado',
      payout: 15.4,
      distanceKm: 9.4,
      completedAt: daysAgo(0, 10),
    },
    {
      id: 'cr-demo-2',
      orderId: `HDF-${year}-1036`,
      customer: 'Rafael Costa',
      payout: 12.8,
      distanceKm: 7.1,
      completedAt: daysAgo(1, 16),
    },
    {
      id: 'cr-demo-3',
      orderId: `HDF-${year}-1035`,
      customer: 'Beatriz Nunes',
      payout: 18.2,
      distanceKm: 12.6,
      completedAt: daysAgo(1, 11),
    },
    {
      id: 'cr-demo-4',
      orderId: `HDF-${year}-1034`,
      customer: 'Otávio Lima',
      payout: 13.5,
      distanceKm: 8.2,
      completedAt: daysAgo(3, 15),
    },
  ]
}

function load(): CourierState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return { activeOrderId: null, completed: seedCompleted(), profile: { ...defaultProfile } }
    }
    const parsed = JSON.parse(raw) as Partial<CourierState>
    return {
      activeOrderId: typeof parsed.activeOrderId === 'string' ? parsed.activeOrderId : null,
      completed: Array.isArray(parsed.completed) ? parsed.completed : seedCompleted(),
      profile: { ...defaultProfile, ...(parsed.profile ?? {}) },
    }
  } catch {
    return { activeOrderId: null, completed: seedCompleted(), profile: { ...defaultProfile } }
  }
}

export const useCourierStore = defineStore('courier', () => {
  const catalog = useCatalogStore()
  const orders = useOrdersStore()
  const producer = useProducerStore()
  const stored = load()

  const activeOrderId = ref<string | null>(stored.activeOrderId)
  const completed = ref<CompletedRun[]>(stored.completed)
  const profile = ref<CourierProfile>(stored.profile)

  const allOrders = computed(() => {
    const merged = new Map<string, Order>()
    for (const order of [...producer.allOrders, ...orders.orders]) {
      merged.set(order.id, order)
    }
    return [...merged.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  })

  function toRun(order: Order): CourierRun {
    const producerId = order.producerIds[0] ?? 'f01'
    const producerData = catalog.producerById(producerId)
    const distanceKm = producerData?.distanceKm ?? 12
    const dropoff: GeoPoint = order.address
      ? {
          lat: buyerPoint.lat,
          lng: buyerPoint.lng,
          label: `${order.address.street}, ${order.address.number} — ${order.address.city}`,
        }
      : buyerPoint
    return {
      orderId: order.id,
      order,
      producerId,
      producerName: producerData?.name ?? order.producerNames[0] ?? 'Produtor local',
      pickup: producerPoint(producerId),
      dropoff,
      distanceKm,
      payout: Number((8.9 + distanceKm * 0.35 + (order.deliveryFee || 0) * 0.5).toFixed(2)),
      itemsCount: order.items.reduce((sum, item) => sum + item.qty, 0),
    }
  }

  const deliveryRuns = computed(() =>
    allOrders.value
      .filter((order) => order.fulfillment === 'delivery' && order.status !== 'cancelled')
      .map(toRun),
  )

  const availableRuns = computed(() =>
    deliveryRuns.value.filter(
      (run) =>
        ['preparing', 'dispatched'].includes(run.order.status) &&
        run.orderId !== activeOrderId.value,
    ),
  )

  const activeRun = computed(() => {
    if (!activeOrderId.value) return null
    const run = deliveryRuns.value.find((entry) => entry.orderId === activeOrderId.value)
    if (!run || !['preparing', 'dispatched'].includes(run.order.status)) return null
    return run
  })

  const runById = (id: string) => deliveryRuns.value.find((run) => run.orderId === id)

  const completedRuns = computed(() =>
    [...completed.value].sort((a, b) => b.completedAt.localeCompare(a.completedAt)),
  )

  const todayEarnings = computed(() => {
    const today = new Date().toDateString()
    return completed.value
      .filter((run) => new Date(run.completedAt).toDateString() === today)
      .reduce((sum, run) => sum + run.payout, 0)
  })

  const weekEarnings = computed(() => {
    const start = new Date()
    start.setDate(start.getDate() - 6)
    start.setHours(0, 0, 0, 0)
    return completed.value
      .filter((run) => new Date(run.completedAt) >= start)
      .reduce((sum, run) => sum + run.payout, 0)
  })

  const totalEarnings = computed(() =>
    completed.value.reduce((sum, run) => sum + run.payout, 0),
  )

  const averagePayout = computed(() => {
    if (!completed.value.length) return 0
    return totalEarnings.value / completed.value.length
  })

  const todayCount = computed(() => {
    const today = new Date().toDateString()
    return completed.value.filter((run) => new Date(run.completedAt).toDateString() === today)
      .length
  })

  function accept(orderId: string) {
    if (!profile.value.available) return false
    const run = deliveryRuns.value.find((entry) => entry.orderId === orderId)
    if (!run || !['preparing', 'dispatched'].includes(run.order.status)) return false
    activeOrderId.value = orderId
    return true
  }

  function pickup(orderId: string) {
    const run = runById(orderId)
    if (!run || run.order.status !== 'preparing') return null
    return producer.advanceOrder(orderId)
  }

  function deliver(orderId: string) {
    const run = runById(orderId)
    if (!run || run.order.status !== 'dispatched') return null
    const next = producer.advanceOrder(orderId)
    if (next !== 'delivered') return next
    completed.value = [
      {
        id: `cr-${Date.now()}`,
        orderId: run.orderId,
        customer: run.order.customer.name,
        payout: run.payout,
        distanceKm: run.distanceKm,
        completedAt: new Date().toISOString(),
      },
      ...completed.value,
    ]
    activeOrderId.value = null
    return next
  }

  function release() {
    activeOrderId.value = null
  }

  function saveProfile(patch: Partial<CourierProfile>) {
    profile.value = { ...profile.value, ...patch }
  }

  function setAvailable(value: boolean) {
    profile.value = { ...profile.value, available: value }
  }

  watch(
    () => [activeOrderId.value, completed.value, profile.value] as const,
    () => {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            activeOrderId: activeOrderId.value,
            completed: completed.value,
            profile: profile.value,
          }),
        )
      } catch {
        /* storage cheio ou bloqueado */
      }
    },
    { deep: true },
  )

  return {
    activeOrderId,
    activeRun,
    availableRuns,
    completedRuns,
    profile,
    todayEarnings,
    weekEarnings,
    totalEarnings,
    averagePayout,
    todayCount,
    runById,
    accept,
    pickup,
    deliver,
    release,
    saveProfile,
    setAvailable,
  }
})
