<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import {
  faArrowRight,
  faBoxOpen,
  faMagnifyingGlass,
  faStore,
  faTruckFast,
} from '@fortawesome/free-solid-svg-icons'
import type { Order, OrderStatus } from '@/types'
import { useProducerStore } from '@/stores/producer'
import { brl } from '@/services/format'
import { formatOrderDate, nextStatus, statusLabels, statusTones } from '@/services/orders'
import BaseBadge from '@/components/ui/BaseBadge.vue'

const store = useProducerStore()
const active = ref('todos')
const query = ref('')

const filters: Array<{ id: string; label: string; statuses: OrderStatus[] | null }> = [
  { id: 'todos', label: 'Todos', statuses: null },
  { id: 'novos', label: 'Novos', statuses: ['confirmed'] },
  { id: 'preparo', label: 'Em preparo', statuses: ['preparing'] },
  { id: 'rota', label: 'Em rota', statuses: ['dispatched', 'ready'] },
  { id: 'concluidos', label: 'Concluídos', statuses: ['delivered', 'picked_up'] },
  { id: 'cancelados', label: 'Cancelados', statuses: ['cancelled'] },
]

function countFor(statuses: OrderStatus[] | null) {
  if (!statuses) return store.allOrders.length
  return store.allOrders.filter((order) => statuses.includes(order.status)).length
}

const filtered = computed(() => {
  const filter = filters.find((entry) => entry.id === active.value)
  const term = query.value.trim().toLowerCase()
  return store.allOrders.filter((order) => {
    if (filter?.statuses && !filter.statuses.includes(order.status)) return false
    if (!term) return true
    return (
      order.id.toLowerCase().includes(term) ||
      order.customer.name.toLowerCase().includes(term) ||
      order.customer.email.toLowerCase().includes(term)
    )
  })
})

function itemCount(order: Order) {
  return order.items.reduce((sum, item) => sum + item.qty, 0)
}

function actionLabel(order: Order) {
  if (order.status === 'confirmed') return 'Aceitar pedido'
  if (order.status === 'preparing') {
    return order.fulfillment === 'pickup' ? 'Pronto para retirada' : 'Saiu para entrega'
  }
  return 'Avançar'
}
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 class="text-xl font-bold text-gray-900">Pedidos</h2>
        <p class="text-sm text-gray-600">Aceite, prepare e acompanhe cada pedido.</p>
      </div>
      <div class="relative">
        <font-awesome-icon
          :icon="faMagnifyingGlass"
          class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-gray-400"
        />
        <input
          v-model="query"
          type="search"
          aria-label="Buscar pedidos"
          placeholder="Buscar por ID ou cliente"
          class="h-10 w-64 rounded-full border border-gray-200 bg-white pl-9 pr-3 text-sm outline-none focus:border-brand-400"
        />
      </div>
    </div>

    <div class="flex gap-1 overflow-x-auto rounded-card border border-gray-100 bg-white p-1.5 shadow-soft">
      <button
        v-for="filter in filters"
        :key="filter.id"
        type="button"
        class="flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition"
        :class="
          active === filter.id
            ? 'bg-brand-50 text-brand-800'
            : 'text-gray-600 hover:bg-gray-50'
        "
        @click="active = filter.id"
      >
        {{ filter.label }}
        <span
          class="rounded-full px-1.5 py-0.5 text-[10px] font-semibold"
          :class="active === filter.id ? 'bg-white text-brand-700' : 'bg-gray-100 text-gray-500'"
        >
          {{ countFor(filter.statuses) }}
        </span>
      </button>
    </div>

    <div
      v-if="!filtered.length"
      class="rounded-card border border-dashed border-gray-200 bg-white px-6 py-14 text-center"
    >
      <span class="mx-auto grid h-14 w-14 place-items-center rounded-full bg-brand-50 text-xl text-brand-700">
        <font-awesome-icon :icon="faBoxOpen" />
      </span>
      <p class="mt-4 font-semibold text-gray-900">Nenhum pedido por aqui</p>
      <p class="mx-auto mt-1 max-w-sm text-sm text-gray-600">
        {{ query ? 'Tente outro termo de busca.' : 'Os pedidos aparecem nesta lista assim que forem feitos.' }}
      </p>
    </div>

    <div v-else class="space-y-3">
      <article
        v-for="order in filtered"
        :key="order.id"
        class="card-surface p-5"
      >
        <div class="flex flex-wrap items-start justify-between gap-4">
          <div class="min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <p class="text-sm font-bold text-gray-900">#{{ order.id }}</p>
              <BaseBadge :tone="statusTones[order.status]">{{ statusLabels[order.status] }}</BaseBadge>
              <BaseBadge tone="neutral">
                <font-awesome-icon :icon="order.fulfillment === 'pickup' ? faStore : faTruckFast" />
                {{ order.fulfillment === 'pickup' ? 'Retirada' : 'Entrega' }}
              </BaseBadge>
            </div>
            <p class="mt-1 text-sm text-gray-800">{{ order.customer.name }}</p>
            <p class="text-xs text-gray-500">
              {{ formatOrderDate(order.createdAt) }} · {{ itemCount(order) }} itens ·
              {{ order.windowLabel }}
            </p>
            <p class="mt-1 text-xs text-gray-500">
              {{ order.items.map((item) => `${item.qty}× ${item.name}`).join(', ') }}
            </p>
          </div>

          <div class="text-right">
            <p class="text-lg font-extrabold text-gray-900">{{ brl(order.total) }}</p>
            <p class="text-[11px] text-gray-500">{{ order.payment === 'pix' ? 'Pix' : 'Cartão' }}</p>
          </div>
        </div>

        <div class="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-gray-100 pt-3">
          <RouterLink
            :to="{ name: 'produtor-pedido', params: { id: order.id } }"
            class="inline-flex h-9 items-center gap-1.5 rounded-full border border-gray-200 px-3 text-xs font-semibold text-gray-700 hover:border-brand-300"
          >
            Ver detalhes
            <font-awesome-icon :icon="faArrowRight" class="text-[9px]" />
          </RouterLink>
          <button
            v-if="nextStatus(order)"
            type="button"
            class="inline-flex h-9 items-center rounded-full bg-brand-600 px-3 text-xs font-semibold text-white hover:bg-brand-700"
            @click="store.advanceOrder(order.id)"
          >
            {{ actionLabel(order) }}
          </button>
        </div>
      </article>
    </div>
  </div>
</template>
