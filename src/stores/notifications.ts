import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'

export interface AppNotification {
  id: string
  title: string
  body: string
  time: string
  read: boolean
  to?: string
}

const STORAGE_KEY = 'hdf.notifications.v1'

const seed: AppNotification[] = [
  {
    id: '3',
    title: 'Novo produtor na sua região',
    body: 'Quinta do Tomate agora entrega em Atibaia.',
    time: 'ontem',
    read: false,
    to: '/produtores/quinta-do-tomate',
  },
  {
    id: '2',
    title: 'Cesta da semana confirmada',
    body: 'Sua cesta chega na quinta-feira, entre 8h e 12h.',
    time: 'há 2 dias',
    read: false,
    to: '/conta/assinatura',
  },
  {
    id: '1',
    title: 'Pedido entregue',
    body: 'Seu pedido anterior foi entregue. Que tal avaliar?',
    time: 'há 3 dias',
    read: true,
    to: '/conta',
  },
]

function load(): AppNotification[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return seed
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return seed
    return parsed.filter(
      (item): item is AppNotification =>
        typeof item?.id === 'string' &&
        typeof item?.title === 'string' &&
        typeof item?.body === 'string' &&
        typeof item?.read === 'boolean',
    )
  } catch {
    return seed
  }
}

export const useNotificationsStore = defineStore('notifications', () => {
  const items = ref<AppNotification[]>(load())

  watch(
    items,
    (value) => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
      } catch {
        /* storage cheio ou bloqueado */
      }
    },
    { deep: true },
  )

  const unread = computed(() => items.value.filter((item) => !item.read).length)
  const sorted = computed(() => [...items.value].sort((a, b) => Number(b.id) - Number(a.id)))

  function markRead(id: string) {
    const item = items.value.find((entry) => entry.id === id)
    if (item) item.read = true
  }

  function markAllRead() {
    items.value = items.value.map((item) => ({ ...item, read: true }))
  }

  function add(input: Omit<AppNotification, 'id' | 'time' | 'read'>) {
    items.value = [
      {
        ...input,
        id: String(Date.now()),
        time: 'agora',
        read: false,
      },
      ...items.value,
    ]
  }

  return { items, sorted, unread, markRead, markAllRead, add }
})
