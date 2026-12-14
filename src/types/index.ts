export type CategorySlug =
  | 'hortalicas'
  | 'frutas'
  | 'ovos-laticinios'
  | 'padaria'
  | 'graos'
  | 'doces'
  | 'flores-mudas'
  | 'bebidas'

export interface Category {
  slug: CategorySlug
  name: string
  icon: string
  blurb: string
}

export interface Producer {
  id: string
  slug: string
  name: string
  owner: string
  city: string
  state: string
  distanceKm: number
  rating: number
  reviewCount: number
  since: number
  story: string
  certifications: string[]
  cover: string
  avatar: string
  verified: boolean
  pickup: boolean
  deliveryFee: number
  deliveryRadiusKm: number
}

export interface Product {
  id: string
  slug: string
  name: string
  category: CategorySlug
  producerId: string
  price: number
  unit: string
  organic: boolean
  stock: number
  rating: number
  reviewCount: number
  image: string
  harvest: string
  description: string
  tags: string[]
  active?: boolean
}

export interface Basket {
  id: string
  slug: string
  name: string
  producerId: string
  price: number
  serves: string
  frequency: string
  items: string[]
  image: string
  subscribers: number
  maxSubscribers: number
}

export interface ProductWithProducer extends Product {
  producer: Producer
}

export interface CartLine {
  productId: string
  qty: number
}

export type OrderStatus =
  | 'confirmed'
  | 'preparing'
  | 'dispatched'
  | 'ready'
  | 'delivered'
  | 'picked_up'
  | 'cancelled'

export type Fulfillment = 'delivery' | 'pickup'
export type PaymentMethod = 'pix' | 'card'

export interface OrderItem {
  productId: string
  name: string
  unit: string
  price: number
  qty: number
  image: string
  producerId: string
  producerName: string
}

export interface OrderAddress {
  cep: string
  street: string
  number: string
  complement: string
  city: string
  state: string
}

export interface OrderCustomer {
  name: string
  email: string
  phone: string
}

export interface OrderEvent {
  status: OrderStatus
  at: string
}

export interface Order {
  id: string
  createdAt: string
  status: OrderStatus
  fulfillment: Fulfillment
  payment: PaymentMethod
  windowLabel: string
  customer: OrderCustomer
  address: OrderAddress | null
  pickupProducerId: string | null
  producerIds: string[]
  producerNames: string[]
  items: OrderItem[]
  subtotal: number
  deliveryFee: number
  total: number
  events: OrderEvent[]
}

export interface Address {
  id: string
  label: string
  cep: string
  street: string
  number: string
  complement: string
  city: string
  state: string
  isDefault: boolean
}
