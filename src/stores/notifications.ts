import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

export interface AppNotification {
  id: number
  title: string
  body: string
  time: string
  read: boolean
}

export const useNotificationsStore = defineStore('notifications', () => {
  const items = ref<AppNotification[]>([
    {
      id: 1,
      title: 'Cesta da semana confirmada',
      body: 'Sua cesta chega na quinta-feira, entre 8h e 12h.',
      time: 'há 2 h',
      read: false,
    },
    {
      id: 2,
      title: 'Novo produtor na sua região',
      body: 'Quinta do Tomate agora entrega em Atibaia.',
      time: 'ontem',
      read: false,
    },
    {
      id: 3,
      title: 'Pedido entregue',
      body: 'Seu pedido #1042 foi entregue. Que tal avaliar?',
      time: 'há 3 dias',
      read: true,
    },
  ])

  const unread = computed(() => items.value.filter((item) => !item.read).length)

  function markAllRead() {
    items.value = items.value.map((item) => ({ ...item, read: true }))
  }

  return { items, unread, markAllRead }
})
