<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import {
  faArrowRight,
  faClipboardList,
  faMagnifyingGlass,
  faTruckFast,
  faWallet,
} from '@fortawesome/free-solid-svg-icons'
import type { OrderStatus } from '@/types'
import { useAdminStore } from '@/stores/admin'
import { brl } from '@/services/format'
import { formatOrderDate, statusLabels, statusTones } from '@/services/orders'
import BaseBadge from '@/components/ui/BaseBadge.vue'

type StatusFilter = 'todos' | OrderStatus

const store = useAdminStore()
const query = ref('')
const status = ref<StatusFilter>('todos')

const statusOptions: Array<{ value: StatusFilter; label: string }> = [
  { value: 'todos', label: 'Todos' },
  { value: 'confirmed', label: 'Confirmados' },
  { value: 'preparing', label: 'Separando' },
  { value: 'dispatched', label: 'Em entrega' },
  { value: 'ready', label: 'Para retirada' },
  { value: 'delivered', label: 'Entregues' },
  { value: 'picked_up', label: 'Retirados' },
  { value: 'cancelled', label: 'Cancelados' },
]

const counts = computed(() => {
  const map = new Map<string, number>()
  for (const order of store.platformOrders) map.set(order.status, (map.get(order.status) ?? 0) + 1)
  return map
})

const filtered = computed(() => {
  const term = query.value.trim().toLowerCase()
  return store.platformOrders.filter((order) => {
    if (status.value !== 'todos' && order.status !== status.value) return false
    if (!term) return true
    return [order.id, order.customer.name, order.customer.email, ...order.producerNames]
      .join(' ')
      .toLowerCase()
      .includes(term)
  })
})

const filteredTotal = computed(() =>
  filtered.value
    .filter((order) => order.status !== 'cancelled')
    .reduce((sum, order) => sum + order.total, 0),
)

const inTransit = computed(
  () =>
    store.platformOrders.filter(
      (order) => order.status === 'dispatched' || order.status === 'ready',
    ).length,
)

const todayCount = computed(() => store.todayOrders.length)
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 class="text-xl font-bold text-gray-900">Pedidos</h2>
        <p class="text-sm text-gray-600">Filtre, acompanhe e abra o detalhe completo.</p>
      </div>
      <BaseBadge tone="brand">{{ store.platformOrders.length }} pedidos</BaseBadge>
    </div>

    <div class="grid gap-3 sm:grid-cols-3">
      <div class="card-surface p-4">
        <div class="flex items-center justify-between">
          <p class="text-xs font-semibold uppercase tracking-wide text-gray-500">Hoje</p>
          <font-awesome-icon :icon="faClipboardList" class="text-brand-600" />
        </div>
        <p class="mt-2 text-xl font-extrabold text-gray-900">{{ todayCount }}</p>
        <p class="text-xs text-gray-500">{{ brl(store.todayGmv) }} em pedidos</p>
      </div>
      <div class="card-surface p-4">
        <div class="flex items-center justify-between">
          <p class="text-xs font-semibold uppercase tracking-wide text-gray-500">Em rota / retirada</p>
          <font-awesome-icon :icon="faTruckFast" class="text-brand-600" />
        </div>
        <p class="mt-2 text-xl font-extrabold text-gray-900">{{ inTransit }}</p>
        <p class="text-xs text-gray-500">aguardando conclusão</p>
      </div>
      <div class="card-surface p-4">
        <div class="flex items-center justify-between">
          <p class="text-xs font-semibold uppercase tracking-wide text-gray-500">No filtro atual</p>
          <font-awesome-icon :icon="faWallet" class="text-brand-600" />
        </div>
        <p class="mt-2 text-xl font-extrabold text-gray-900">{{ brl(filteredTotal) }}</p>
        <p class="text-xs text-gray-500">{{ filtered.length }} pedidos exibidos</p>
      </div>
    </div>

    <div class="card-surface p-4">
      <div class="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div class="flex gap-1 overflow-x-auto rounded-full border border-gray-200 bg-gray-50 p-1">
          <button
            v-for="option in statusOptions"
            :key="option.value"
            type="button"
            class="shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition"
            :class="
              status === option.value
                ? 'bg-white text-brand-800 shadow-sm'
                : 'text-gray-500 hover:text-gray-800'
            "
            @click="status = option.value"
          >
            {{ option.label }}
            <span v-if="option.value !== 'todos'" class="text-[10px] text-gray-400">
              {{ counts.get(option.value) ?? 0 }}
            </span>
          </button>
        </div>

        <label class="flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-2">
          <font-awesome-icon :icon="faMagnifyingGlass" class="text-xs text-gray-400" />
          <input
            v-model="query"
            type="search"
            placeholder="Pedido, cliente ou produtor…"
            aria-label="Buscar pedidos"
            class="w-full bg-transparent text-sm xl:w-60"
          />
        </label>
      </div>
    </div>

    <section class="card-surface overflow-hidden">
      <div v-if="!filtered.length" class="p-10 text-center">
        <span class="mx-auto grid h-12 w-12 place-items-center rounded-full bg-brand-50 text-brand-700">
          <font-awesome-icon :icon="faClipboardList" />
        </span>
        <p class="mt-3 text-sm font-semibold text-gray-900">Nenhum pedido neste filtro</p>
        <p class="mt-1 text-xs text-gray-500">Ajuste o status ou a busca para ver outros pedidos.</p>
      </div>

      <div v-else class="overflow-x-auto">
        <table class="w-full min-w-[840px] text-left text-sm">
          <thead>
            <tr class="border-b border-gray-100 bg-gray-50/60 text-[11px] uppercase tracking-wide text-gray-500">
              <th scope="col" class="px-4 py-2.5 font-semibold">Pedido</th>
              <th scope="col" class="px-4 py-2.5 font-semibold">Cliente</th>
              <th scope="col" class="px-4 py-2.5 font-semibold">Produtor</th>
              <th scope="col" class="px-4 py-2.5 font-semibold">Modalidade</th>
              <th scope="col" class="px-4 py-2.5 text-right font-semibold">Total</th>
              <th scope="col" class="px-4 py-2.5 text-right font-semibold">Status</th>
              <th scope="col" class="px-4 py-2.5" />
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-50">
            <tr
              v-for="order in filtered"
              :key="order.id"
              class="transition hover:bg-brand-50/30"
              :class="order.status === 'cancelled' ? 'bg-gray-50/60' : ''"
            >
              <td class="px-4 py-3">
                <p class="font-semibold text-gray-900">#{{ order.id }}</p>
                <p class="text-[11px] text-gray-500">{{ formatOrderDate(order.createdAt) }}</p>
              </td>
              <td class="px-4 py-3">
                <p class="text-gray-800">{{ order.customer.name }}</p>
                <p class="text-[11px] text-gray-500">{{ order.address?.city ?? (order.fulfillment === 'pickup' ? 'Retirada' : '—') }}</p>
              </td>
              <td class="px-4 py-3 text-gray-700">{{ order.producerNames.join(', ') }}</td>
              <td class="px-4 py-3">
                <p class="text-xs text-gray-700">
                  {{ order.fulfillment === 'pickup' ? 'Retirada na fazenda' : 'Entrega' }}
                </p>
                <p class="text-[11px] text-gray-500">{{ order.payment === 'pix' ? 'Pix' : 'Cartão' }}</p>
              </td>
              <td class="px-4 py-3 text-right font-semibold text-gray-900">{{ brl(order.total) }}</td>
              <td class="px-4 py-3 text-right">
                <BaseBadge :tone="statusTones[order.status]">{{ statusLabels[order.status] }}</BaseBadge>
              </td>
              <td class="px-4 py-3 text-right">
                <RouterLink
                  :to="`/admin/pedidos/${order.id}`"
                  class="inline-flex h-8 items-center gap-1.5 rounded-full border border-gray-200 px-3 text-[11px] font-semibold text-gray-700 hover:border-brand-300 hover:text-brand-800"
                >
                  Detalhe
                  <font-awesome-icon :icon="faArrowRight" class="text-[9px]" />
                </RouterLink>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>
