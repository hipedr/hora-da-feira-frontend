import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import { useCatalogStore } from './catalog'

const STORAGE_KEY = 'hdf.baskets.v1'

interface StoredSubscriptions {
  active: string[]
  paused: string[]
}

function cleanIds(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((id): id is string => typeof id === 'string') : []
}

function load(): StoredSubscriptions {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { active: [], paused: [] }
    const parsed: unknown = JSON.parse(raw)
    // Formato antigo: apenas a lista de cestas ativas.
    if (Array.isArray(parsed)) return { active: cleanIds(parsed), paused: [] }
    const record = parsed as Partial<StoredSubscriptions>
    return { active: cleanIds(record.active), paused: cleanIds(record.paused) }
  } catch {
    return { active: [], paused: [] }
  }
}

export const useSubscriptionsStore = defineStore('subscriptions', () => {
  const catalog = useCatalogStore()
  const stored = load()
  const ids = ref<string[]>(stored.active)
  const pausedIds = ref<string[]>(stored.paused)

  watch(
    [ids, pausedIds],
    () => {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({ active: ids.value, paused: pausedIds.value }),
        )
      } catch {
        /* storage cheio ou bloqueado */
      }
    },
    { deep: true },
  )

  const isActive = (basketId: string) => ids.value.includes(basketId)
  const isPaused = (basketId: string) => pausedIds.value.includes(basketId)

  const active = computed(() =>
    catalog.allBaskets
      .filter((basket) => ids.value.includes(basket.id))
      .map((basket) => ({
        ...basket,
        producer: catalog.producerById(basket.producerId),
        paused: pausedIds.value.includes(basket.id),
      })),
  )

  const count = computed(() => ids.value.length)
  const runningCount = computed(
    () => ids.value.filter((id) => !pausedIds.value.includes(id)).length,
  )

  function activate(basketId: string) {
    if (!ids.value.includes(basketId)) ids.value = [...ids.value, basketId]
    pausedIds.value = pausedIds.value.filter((id) => id !== basketId)
  }

  function pause(basketId: string) {
    if (!ids.value.includes(basketId)) ids.value = [...ids.value, basketId]
    if (!pausedIds.value.includes(basketId)) pausedIds.value = [...pausedIds.value, basketId]
  }

  function resume(basketId: string) {
    if (!ids.value.includes(basketId)) ids.value = [...ids.value, basketId]
    pausedIds.value = pausedIds.value.filter((id) => id !== basketId)
  }

  function cancel(basketId: string) {
    ids.value = ids.value.filter((id) => id !== basketId)
    pausedIds.value = pausedIds.value.filter((id) => id !== basketId)
  }

  /** Alterna entre assinar, pausar e retomar. */
  function toggle(basketId: string) {
    if (!isActive(basketId)) {
      activate(basketId)
      return 'active'
    }
    if (isPaused(basketId)) {
      resume(basketId)
      return 'active'
    }
    pause(basketId)
    return 'paused'
  }

  return {
    ids,
    pausedIds,
    active,
    count,
    runningCount,
    isActive,
    isPaused,
    activate,
    pause,
    resume,
    cancel,
    toggle,
  }
})
