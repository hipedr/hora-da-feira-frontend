import type { Fulfillment, Order, OrderStatus } from '@/types'

export const deliveryFlow: readonly OrderStatus[] = [
  'confirmed',
  'preparing',
  'dispatched',
  'delivered',
]

export const pickupFlow: readonly OrderStatus[] = [
  'confirmed',
  'preparing',
  'ready',
  'picked_up',
]

export const statusLabels: Record<OrderStatus, string> = {
  confirmed: 'Pedido confirmado',
  preparing: 'Separando os produtos',
  dispatched: 'Saiu para entrega',
  ready: 'Pronto para retirada',
  delivered: 'Entregue',
  picked_up: 'Retirado',
  cancelled: 'Cancelado',
}

const statusDescriptions: Record<OrderStatus, string> = {
  confirmed: 'Recebemos seu pedido e já avisamos os produtores.',
  preparing: 'Os produtores estão colhendo e separando os itens com cuidado.',
  dispatched: 'Seu pedido saiu para entrega. Acompanhe o trajeto no mapa.',
  ready: 'Sua cesta está pronta. É só retirar na fazenda no horário combinado.',
  delivered: 'Pedido entregue. Bom apetite e até a próxima feira!',
  picked_up: 'Pedido retirado. Obrigado por apoiar produtores locais!',
  cancelled: 'Este pedido foi cancelado.',
}

export const statusTones: Record<OrderStatus, 'brand' | 'tomato' | 'neutral' | 'success'> = {
  confirmed: 'brand',
  preparing: 'brand',
  dispatched: 'tomato',
  ready: 'tomato',
  delivered: 'success',
  picked_up: 'success',
  cancelled: 'neutral',
}

export function statusFlow(fulfillment: Fulfillment): readonly OrderStatus[] {
  return fulfillment === 'pickup' ? pickupFlow : deliveryFlow
}

export function statusDescription(status: OrderStatus): string {
  return statusDescriptions[status]
}

export function isFinalStatus(status: OrderStatus): boolean {
  return status === 'delivered' || status === 'picked_up' || status === 'cancelled'
}

export function nextStatus(order: Order): OrderStatus | null {
  if (isFinalStatus(order.status)) return null
  const flow = statusFlow(order.fulfillment)
  const index = flow.indexOf(order.status)
  if (index < 0 || index === flow.length - 1) return null
  return flow[index + 1] ?? null
}

export function statusStep(order: Order, status: OrderStatus): 'done' | 'current' | 'upcoming' {
  const flow = statusFlow(order.fulfillment)
  const currentIndex = flow.indexOf(order.status)
  const stepIndex = flow.indexOf(status)
  if (currentIndex < 0 || stepIndex < 0) return 'upcoming'
  if (stepIndex < currentIndex) return 'done'
  if (stepIndex === currentIndex) return 'current'
  return 'upcoming'
}

export function formatOrderDate(iso: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso))
}

export function formatEventTime(iso: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso))
}

export function formatNextDelivery(): string {
  const now = new Date()
  const next = new Date(now)
  const daysUntilThursday = (4 - now.getDay() + 7) % 7 || 7
  next.setDate(now.getDate() + daysUntilThursday)
  return new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
  }).format(next)
}
