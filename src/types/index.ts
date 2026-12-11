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
