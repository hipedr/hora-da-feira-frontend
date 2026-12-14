import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import type { Order, OrderItem, OrderStatus } from '@/types'
import type { Role } from './auth'
import { useCatalogStore } from './catalog'
import { useOrdersStore } from './orders'
import { useProducerStore } from './producer'

const STORAGE_KEY = 'hdf.admin.v1'

export interface AdminProducer {
  id: string
  farm: string
  owner: string
  city: string
  state: string
  email: string
  phone: string
  status: 'pending' | 'approved' | 'rejected' | 'suspended'
  submittedAt: string
  documents: string[]
  products: number
  rating: number
}

export interface AdminUser {
  id: string
  name: string
  email: string
  role: Role
  status: 'active' | 'blocked'
  joinedAt: string
  orders: number
}

export interface AdminCourier {
  id: string
  name: string
  city: string
  vehicle: 'Moto' | 'Bicicleta' | 'Carro'
  status: 'pending' | 'approved' | 'suspended'
  deliveries: number
  rating: number
  onTimeRate: number
  earnings: number
}

export interface AdminCategory {
  slug: string
  name: string
  blurb: string
  icon: string
  active: boolean
  featured: boolean
  banner: string
  custom?: boolean
}

export interface AdminDispute {
  id: string
  orderId: string
  customer: string
  reason: string
  amount: number
  status: 'open' | 'resolved'
  openedAt: string
}

export interface AdminSettings {
  commission: number
  deliveryBase: number
  maxRadius: number
  minOrder: number
  freeDeliveryAbove: number
  payoutDay: string
  supportEmail: string
  autoApproveProducers: boolean
  autoApproveCouriers: boolean
}

export type BasketStatus = 'active' | 'paused' | 'cancelled'

interface AdminState {
  producers: AdminProducer[]
  users: AdminUser[]
  couriers: AdminCourier[]
  categories: AdminCategory[]
  disputes: AdminDispute[]
  settings: AdminSettings
  basketStatus: Record<string, BasketStatus>
}

export const defaultSettings: AdminSettings = {
  commission: 12,
  deliveryBase: 5.9,
  maxRadius: 25,
  minOrder: 25,
  freeDeliveryAbove: 120,
  payoutDay: 'quinta',
  supportEmail: 'ajuda@horadafeira.com.br',
  autoApproveProducers: false,
  autoApproveCouriers: false,
}

function daysAgo(days: number, hour = 9) {
  const date = new Date()
  date.setDate(date.getDate() - days)
  date.setHours(hour, 15, 0, 0)
  return date.toISOString()
}

function plusHours(iso: string, hours: number) {
  return new Date(new Date(iso).getTime() + hours * 60 * 60 * 1000).toISOString()
}

function seedCategories(catalog: ReturnType<typeof useCatalogStore>): AdminCategory[] {
  return catalog.allCategories.map((category, index) => ({
    slug: category.slug,
    name: category.name,
    blurb: category.blurb,
    icon: category.icon,
    active: true,
    featured: index < 4,
    banner: index === 0 ? 'Colheita da semana com frete reduzido' : '',
  }))
}

function seedProducers(catalog: ReturnType<typeof useCatalogStore>): AdminProducer[] {
  const approved: AdminProducer[] = catalog.allProducers.map((producer, index) => ({
    id: producer.id,
    farm: producer.name,
    owner: producer.owner,
    city: producer.city,
    state: producer.state,
    email: `${producer.slug}@exemplo.com`,
    phone: `(11) 9${String(7000 + index * 137).padStart(4, '0')}-${String(1000 + index * 311).slice(-4)}`,
    status: index === 9 ? 'suspended' : 'approved',
    submittedAt: daysAgo(120 - index * 7, 10),
    documents: ['CNPJ', 'Certidão negativa', 'Comprovante de endereço'],
    products: catalog.allProducts.filter((product) => product.producerId === producer.id).length,
    rating: producer.rating,
  }))

  const applications: AdminProducer[] = [
    {
      id: 'ap-01',
      farm: 'Fazenda Serra Azul',
      owner: 'Luciana Prado',
      city: 'Salesópolis',
      state: 'SP',
      email: 'luciana@serraazul.exemplo.com',
      phone: '(11) 98888-1010',
      status: 'pending',
      submittedAt: daysAgo(0, 8),
      documents: ['CNPJ', 'Certificado orgânico', 'Comprovante de endereço'],
      products: 0,
      rating: 0,
    },
    {
      id: 'ap-02',
      farm: 'Horta do Alto',
      owner: 'Pedro Kawamura',
      city: 'Cotia',
      state: 'SP',
      email: 'pedro@hortadoalto.exemplo.com',
      phone: '(11) 97777-2020',
      status: 'pending',
      submittedAt: daysAgo(1, 14),
      documents: ['CPF', 'Comprovante de endereço'],
      products: 0,
      rating: 0,
    },
    {
      id: 'ap-03',
      farm: 'Sítio Maravilha',
      owner: 'Rita de Cássia',
      city: 'Juquitiba',
      state: 'SP',
      email: 'rita@maravilha.exemplo.com',
      phone: '(11) 96666-3030',
      status: 'pending',
      submittedAt: daysAgo(2, 11),
      documents: ['CNPJ', 'Certidão negativa', 'Certificado agroecológico'],
      products: 0,
      rating: 0,
    },
    {
      id: 'ap-04',
      farm: 'Pomar do Vale',
      owner: 'Sérgio Almeida',
      city: 'Embu-Guaçu',
      state: 'SP',
      email: 'sergio@pomardovale.exemplo.com',
      phone: '(11) 95555-4040',
      status: 'rejected',
      submittedAt: daysAgo(6, 16),
      documents: ['CPF'],
      products: 0,
      rating: 0,
    },
  ]

  return [...applications, ...approved]
}

function seedUsers(catalog: ReturnType<typeof useCatalogStore>): AdminUser[] {
  const buyers = [
    { name: 'Ana Souza', email: 'comprador@horadafeira.test', orders: 14 },
    { name: 'Carla Mendes', email: 'carla@exemplo.com', orders: 8 },
    { name: 'Bruno Lima', email: 'bruno@exemplo.com', orders: 6 },
    { name: 'Paula Reis', email: 'paula@exemplo.com', orders: 3 },
    { name: 'Tiago Nunes', email: 'tiago@exemplo.com', orders: 2 },
    { name: 'Helena Prado', email: 'helena@exemplo.com', orders: 11 },
    { name: 'Rafael Costa', email: 'rafael@exemplo.com', orders: 1 },
    { name: 'Beatriz Nunes', email: 'beatriz@exemplo.com', orders: 5 },
  ]

  return [
    ...buyers.map((buyer, index) => ({
      id: `u-b${index + 1}`,
      name: buyer.name,
      email: buyer.email,
      role: 'buyer' as const,
      status: index === 6 ? ('blocked' as const) : ('active' as const),
      joinedAt: daysAgo(200 - index * 17, 9),
      orders: buyer.orders,
    })),
    ...catalog.allProducers.slice(0, 6).map((producer, index) => ({
      id: `u-p${index + 1}`,
      name: producer.owner,
      email: `${producer.slug}@exemplo.com`,
      role: 'producer' as const,
      status: 'active' as const,
      joinedAt: daysAgo(400 - index * 25, 10),
      orders: 12 + index * 7,
    })),
    {
      id: 'u-c1',
      name: 'Diego Matos',
      email: 'entregador@horadafeira.test',
      role: 'courier',
      status: 'active',
      joinedAt: daysAgo(90, 8),
      orders: 48,
    },
    {
      id: 'u-a1',
      name: 'Equipe Hora da Feira',
      email: 'admin@horadafeira.test',
      role: 'admin',
      status: 'active',
      joinedAt: daysAgo(700, 8),
      orders: 0,
    },
  ]
}

function seedCouriers(): AdminCourier[] {
  return [
    {
      id: 'c-01',
      name: 'Diego Matos',
      city: 'São Paulo',
      vehicle: 'Moto',
      status: 'approved',
      deliveries: 128,
      rating: 4.9,
      onTimeRate: 97,
      earnings: 2145.8,
    },
    {
      id: 'c-02',
      name: 'Camila Rocha',
      city: 'São Paulo',
      vehicle: 'Bicicleta',
      status: 'approved',
      deliveries: 86,
      rating: 4.8,
      onTimeRate: 94,
      earnings: 1380.4,
    },
    {
      id: 'c-03',
      name: 'Otávio Lima',
      city: 'Guarulhos',
      vehicle: 'Carro',
      status: 'suspended',
      deliveries: 41,
      rating: 4.3,
      onTimeRate: 82,
      earnings: 725.1,
    },
    {
      id: 'c-04',
      name: 'Rafael Costa',
      city: 'Osasco',
      vehicle: 'Moto',
      status: 'pending',
      deliveries: 0,
      rating: 0,
      onTimeRate: 0,
      earnings: 0,
    },
    {
      id: 'c-05',
      name: 'Juliana Freitas',
      city: 'Mogi das Cruzes',
      vehicle: 'Carro',
      status: 'pending',
      deliveries: 0,
      rating: 0,
      onTimeRate: 0,
      earnings: 0,
    },
  ]
}

function seedDisputes(): AdminDispute[] {
  return [
    {
      id: 'd-01',
      orderId: 'HDF-2026-1040',
      customer: 'Diego Matos',
      reason: 'Item faltando na entrega',
      amount: 12.9,
      status: 'open',
      openedAt: daysAgo(0, 13),
    },
    {
      id: 'd-02',
      orderId: 'HDF-2026-1035',
      customer: 'Beatriz Nunes',
      reason: 'Pedido entregue fora da janela',
      amount: 8.5,
      status: 'open',
      openedAt: daysAgo(1, 17),
    },
    {
      id: 'd-03',
      orderId: 'HDF-2026-1031',
      customer: 'Helena Prado',
      reason: 'Cobrança duplicada no cartão',
      amount: 42.3,
      status: 'resolved',
      openedAt: daysAgo(4, 10),
    },
  ]
}

function buildPlatformOrders(catalog: ReturnType<typeof useCatalogStore>): Order[] {
  const producers = catalog.allProducers.filter((producer) => producer.id !== 'f01')
  const customers = [
    'Helena Prado',
    'Rafael Costa',
    'Beatriz Nunes',
    'Otávio Lima',
    'Juliana Freitas',
    'Marcos Vieira',
    'Lívia Campos',
    'Gustavo Pires',
  ]
  const statuses: OrderStatus[] = [
    'delivered',
    'delivered',
    'preparing',
    'dispatched',
    'confirmed',
    'picked_up',
    'cancelled',
    'delivered',
  ]
  const windows = ['Quinta, 8h às 12h', 'Sexta, 13h às 18h', 'Sábado, 8h às 12h']

  return statuses.flatMap((status, index) => {
    const producer = producers[index % producers.length]
    if (!producer) return []
    const products = catalog.allProducts
      .filter((product) => product.producerId === producer.id)
      .slice(0, 2)
    if (!products.length) return []

    const items: OrderItem[] = products.map((product, itemIndex) => ({
      productId: product.id,
      name: product.name,
      unit: product.unit,
      price: product.price,
      qty: itemIndex === 0 ? 2 : 1,
      image: product.image,
      producerId: producer.id,
      producerName: producer.name,
    }))
    const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0)
    const pickup = status === 'picked_up' || status === 'ready'
    const deliveryFee = pickup ? 0 : producer.deliveryFee
    const createdAt = daysAgo(index % 6, 8 + index)
    const flow: OrderStatus[] = pickup
      ? ['confirmed', 'preparing', 'ready', 'picked_up']
      : ['confirmed', 'preparing', 'dispatched', 'delivered']
    const reached = flow.slice(0, Math.max(1, flow.indexOf(status) + 1))
    if (status === 'cancelled') reached.push('cancelled')

    return [
      {
        id: `HDF-2026-09${String(40 + index).padStart(2, '0')}`,
        createdAt,
        status,
        fulfillment: pickup ? 'pickup' : 'delivery',
        payment: index % 3 === 0 ? 'card' : 'pix',
        windowLabel: windows[index % windows.length]!,
        customer: {
          name: customers[index % customers.length]!,
          email: `${customers[index % customers.length]!.split(' ')[0]!.toLowerCase()}@exemplo.com`,
          phone: `(11) 9${String(8000 + index * 91).slice(-4)}-${String(2000 + index * 73).slice(-4)}`,
        },
        address: pickup
          ? null
          : {
              cep: '01310-100',
              street: 'Avenida Paulista',
              number: String(1000 + index * 10),
              complement: index % 2 ? 'Apto 42' : '',
              city: 'São Paulo',
              state: 'SP',
            },
        pickupProducerId: pickup ? producer.id : null,
        producerIds: [producer.id],
        producerNames: [producer.name],
        items,
        subtotal,
        deliveryFee,
        total: subtotal + deliveryFee,
        events: reached.map((entry, eventIndex) => ({
          status: entry,
          at: eventIndex === 0 ? createdAt : plusHours(createdAt, eventIndex * 2),
        })),
      },
    ]
  })
}

function load(): Partial<AdminState> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as Partial<AdminState>) : {}
  } catch {
    return {}
  }
}

export const useAdminStore = defineStore('admin', () => {
  const catalog = useCatalogStore()
  const orders = useOrdersStore()
  const producer = useProducerStore()
  const stored = load()

  const platformSeeds = ref<Order[]>(buildPlatformOrders(catalog))
  const producers = ref<AdminProducer[]>(stored.producers ?? seedProducers(catalog))
  const users = ref<AdminUser[]>(stored.users ?? seedUsers(catalog))
  const couriers = ref<AdminCourier[]>(stored.couriers ?? seedCouriers())
  const categories = ref<AdminCategory[]>(stored.categories ?? seedCategories(catalog))
  const disputes = ref<AdminDispute[]>(stored.disputes ?? seedDisputes())
  const settings = ref<AdminSettings>({ ...defaultSettings, ...(stored.settings ?? {}) })
  const basketStatus = ref<Record<string, BasketStatus>>(stored.basketStatus ?? {})

  const platformOrders = computed(() => {
    const merged = new Map<string, Order>()
    for (const order of [...producer.allOrders, ...orders.orders, ...platformSeeds.value]) {
      merged.set(order.id, order)
    }
    return [...merged.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  })

  const validOrders = computed(() =>
    platformOrders.value.filter((order) => order.status !== 'cancelled'),
  )

  const gmv = computed(() => validOrders.value.reduce((sum, order) => sum + order.total, 0))

  const commissionRevenue = computed(() => gmv.value * (settings.value.commission / 100))

  const todayOrders = computed(() => {
    const today = new Date().toDateString()
    return platformOrders.value.filter(
      (order) => new Date(order.createdAt).toDateString() === today,
    )
  })

  const todayGmv = computed(() =>
    todayOrders.value
      .filter((order) => order.status !== 'cancelled')
      .reduce((sum, order) => sum + order.total, 0),
  )

  const approvedProducers = computed(
    () => producers.value.filter((entry) => entry.status === 'approved').length,
  )

  const pendingProducers = computed(
    () => producers.value.filter((entry) => entry.status === 'pending').length,
  )

  const pendingCouriers = computed(
    () => couriers.value.filter((entry) => entry.status === 'pending').length,
  )

  const openDisputes = computed(
    () => disputes.value.filter((entry) => entry.status === 'open').length,
  )

  const averageTicket = computed(() =>
    validOrders.value.length ? gmv.value / validOrders.value.length : 0,
  )

  const salesByDay = computed(() => {
    const days: Array<{ label: string; total: number; count: number }> = []
    for (let offset = 6; offset >= 0; offset -= 1) {
      const date = new Date()
      date.setDate(date.getDate() - offset)
      const label = new Intl.DateTimeFormat('pt-BR', { weekday: 'short' })
        .format(date)
        .replace('.', '')
      const matching = validOrders.value.filter(
        (order) => new Date(order.createdAt).toDateString() === date.toDateString(),
      )
      days.push({
        label,
        total: matching.reduce((sum, order) => sum + order.total, 0),
        count: matching.length,
      })
    }
    return days
  })

  const topProducers = computed(() => {
    const totals = new Map<string, { name: string; total: number; orders: number }>()
    for (const order of validOrders.value) {
      for (const name of order.producerNames) {
        const current = totals.get(name) ?? { name, total: 0, orders: 0 }
        current.total += order.total / order.producerNames.length
        current.orders += 1
        totals.set(name, current)
      }
    }
    return [...totals.values()].sort((a, b) => b.total - a.total).slice(0, 5)
  })

  const basketPlans = computed(() =>
    catalog.allBaskets.map((basket) => ({
      ...basket,
      producer: catalog.producerById(basket.producerId),
      status: basketStatus.value[basket.id] ?? 'active',
      monthly: basket.price * 4,
      capacity: basket.maxSubscribers
        ? Math.round((basket.subscribers / basket.maxSubscribers) * 100)
        : 0,
    })),
  )

  const basketSummary = computed(() => ({
    plans: basketPlans.value.length,
    subscribers: basketPlans.value.reduce((sum, plan) => sum + plan.subscribers, 0),
    paused: basketPlans.value.filter((plan) => plan.status === 'paused').length,
    cancelled: basketPlans.value.filter((plan) => plan.status === 'cancelled').length,
    mrr: basketPlans.value
      .filter((plan) => plan.status === 'active')
      .reduce((sum, plan) => sum + plan.monthly * plan.subscribers, 0),
  }))

  function setBasketStatus(id: string, status: BasketStatus) {
    basketStatus.value = { ...basketStatus.value, [id]: status }
  }

  const ordersById = (id: string) => platformOrders.value.find((order) => order.id === id)

  const transactions = computed(() =>
    platformOrders.value.map((order) => {
      const fee = order.total * (settings.value.commission / 100)
      return {
        id: `tx-${order.id}`,
        orderId: order.id,
        customer: order.customer.name,
        producerName: order.producerNames[0] ?? 'Produtor',
        total: order.total,
        fee,
        payout: order.total - fee,
        status: order.status,
        createdAt: order.createdAt,
        payment: order.payment,
      }
    }),
  )

  const pendingPayouts = computed(() =>
    transactions.value
      .filter((entry) => !['delivered', 'picked_up', 'cancelled'].includes(entry.status))
      .reduce((sum, entry) => sum + entry.payout, 0),
  )

  const paidPayouts = computed(() =>
    transactions.value
      .filter((entry) => ['delivered', 'picked_up'].includes(entry.status))
      .reduce((sum, entry) => sum + entry.payout, 0),
  )

  const refundedTotal = computed(() =>
    transactions.value
      .filter((entry) => entry.status === 'cancelled')
      .reduce((sum, entry) => sum + entry.total, 0),
  )

  function setProducerStatus(id: string, status: AdminProducer['status']) {
    producers.value = producers.value.map((entry) =>
      entry.id === id ? { ...entry, status } : entry,
    )
  }

  function toggleUser(id: string) {
    users.value = users.value.map((entry) =>
      entry.id === id
        ? { ...entry, status: entry.status === 'active' ? 'blocked' : 'active' }
        : entry,
    )
  }

  function setCourierStatus(id: string, status: AdminCourier['status']) {
    couriers.value = couriers.value.map((entry) =>
      entry.id === id ? { ...entry, status } : entry,
    )
  }

  function toggleCategory(slug: string, field: 'active' | 'featured') {
    categories.value = categories.value.map((entry) =>
      entry.slug === slug ? { ...entry, [field]: !entry[field] } : entry,
    )
  }

  function saveCategory(patch: AdminCategory) {
    const existing = categories.value.find((entry) => entry.slug === patch.slug)
    if (existing) {
      categories.value = categories.value.map((entry) =>
        entry.slug === patch.slug ? { ...entry, ...patch } : entry,
      )
      return
    }
    categories.value = [...categories.value, { ...patch, custom: true }].reverse()
  }

  function removeCategory(slug: string) {
    categories.value = categories.value.filter((entry) => entry.slug !== slug)
  }

  function resolveDispute(id: string) {
    disputes.value = disputes.value.map((entry) =>
      entry.id === id ? { ...entry, status: 'resolved' } : entry,
    )
  }

  function saveSettings(patch: Partial<AdminSettings>) {
    settings.value = { ...settings.value, ...patch }
  }

  watch(
    [producers, users, couriers, categories, disputes, settings, basketStatus],
    () => {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            producers: producers.value,
            users: users.value,
            couriers: couriers.value,
            categories: categories.value,
            disputes: disputes.value,
            settings: settings.value,
            basketStatus: basketStatus.value,
          }),
        )
      } catch {
        /* storage cheio ou bloqueado */
      }
    },
    { deep: true },
  )

  return {
    platformOrders,
    validOrders,
    gmv,
    commissionRevenue,
    todayOrders,
    todayGmv,
    approvedProducers,
    pendingProducers,
    pendingCouriers,
    openDisputes,
    averageTicket,
    salesByDay,
    topProducers,
    basketPlans,
    basketSummary,
    basketStatus,
    setBasketStatus,
    ordersById,
    transactions,
    pendingPayouts,
    paidPayouts,
    refundedTotal,
    producers,
    users,
    couriers,
    categories,
    disputes,
    settings,
    setProducerStatus,
    toggleUser,
    setCourierStatus,
    toggleCategory,
    saveCategory,
    removeCategory,
    resolveDispute,
    saveSettings,
  }
})
