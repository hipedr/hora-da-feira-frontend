<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  faArrowTrendUp,
  faBicycle,
  faCar,
  faCircleCheck,
  faMagnifyingGlass,
  faMotorcycle,
  faRotateLeft,
  faStar,
  faStopwatch,
  faTruckFast,
  faUserShield,
} from '@fortawesome/free-solid-svg-icons'
import { useAdminStore, type AdminCourier } from '@/stores/admin'
import { brl } from '@/services/format'
import BaseBadge from '@/components/ui/BaseBadge.vue'

type Filter = 'todos' | AdminCourier['status']

const store = useAdminStore()
const filter = ref<Filter>('pending')
const query = ref('')
const notice = ref('')

const filters: Array<{ value: Filter; label: string }> = [
  { value: 'pending', label: 'Pendentes' },
  { value: 'approved', label: 'Aprovados' },
  { value: 'suspended', label: 'Suspensos' },
  { value: 'todos', label: 'Todos' },
]

const counts = computed(() => ({
  pending: store.couriers.filter((entry) => entry.status === 'pending').length,
  approved: store.couriers.filter((entry) => entry.status === 'approved').length,
  suspended: store.couriers.filter((entry) => entry.status === 'suspended').length,
  todos: store.couriers.length,
}))

const filtered = computed(() => {
  const term = query.value.trim().toLowerCase()
  return store.couriers.filter((entry) => {
    if (filter.value !== 'todos' && entry.status !== filter.value) return false
    if (!term) return true
    return `${entry.name} ${entry.city} ${entry.vehicle}`.toLowerCase().includes(term)
  })
})

const statusLabels: Record<AdminCourier['status'], string> = {
  pending: 'Aguardando análise',
  approved: 'Aprovado',
  suspended: 'Suspenso',
}

const statusTones: Record<AdminCourier['status'], 'brand' | 'success' | 'neutral'> = {
  pending: 'brand',
  approved: 'success',
  suspended: 'neutral',
}

const vehicleIcons = {
  Moto: faMotorcycle,
  Bicicleta: faBicycle,
  Carro: faCar,
}

const totals = computed(() => {
  const active = store.couriers.filter((entry) => entry.status === 'approved')
  return {
    deliveries: active.reduce((sum, entry) => sum + entry.deliveries, 0),
    earnings: active.reduce((sum, entry) => sum + entry.earnings, 0),
    onTime: active.length
      ? Math.round(active.reduce((sum, entry) => sum + entry.onTimeRate, 0) / active.length)
      : 0,
  }
})

function act(entry: AdminCourier, status: AdminCourier['status']) {
  store.setCourierStatus(entry.id, status)
  const messages: Record<AdminCourier['status'], string> = {
    approved: `${entry.name} aprovado. As corridas já podem ser liberadas.`,
    suspended: `${entry.name} suspenso. O entregador não recebe novas corridas.`,
    pending: `${entry.name} voltou para a fila de análise.`,
  }
  notice.value = messages[status]
  window.setTimeout(() => (notice.value = ''), 4000)
}
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 class="text-xl font-bold text-gray-900">Entregadores</h2>
        <p class="text-sm text-gray-600">Aprove parceiros e acompanhe o desempenho das corridas.</p>
      </div>
      <BaseBadge tone="brand">{{ counts.approved }} aprovados</BaseBadge>
    </div>

    <div
      v-if="notice"
      class="rounded-card border border-brand-200 bg-brand-50 px-4 py-3 text-sm font-medium text-brand-800"
      aria-live="polite"
    >
      {{ notice }}
    </div>

    <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <div class="card-surface p-4">
        <div class="flex items-center justify-between">
          <p class="text-xs font-semibold uppercase tracking-wide text-gray-500">Entregas</p>
          <font-awesome-icon :icon="faTruckFast" class="text-brand-600" />
        </div>
        <p class="mt-2 text-xl font-extrabold text-gray-900">{{ totals.deliveries }}</p>
        <p class="text-xs text-gray-500">parceiros aprovados</p>
      </div>
      <div class="card-surface p-4">
        <div class="flex items-center justify-between">
          <p class="text-xs font-semibold uppercase tracking-wide text-gray-500">Repasses</p>
          <font-awesome-icon :icon="faArrowTrendUp" class="text-brand-600" />
        </div>
        <p class="mt-2 text-xl font-extrabold text-gray-900">{{ brl(totals.earnings) }}</p>
        <p class="text-xs text-gray-500">acumulado simulado</p>
      </div>
      <div class="card-surface p-4">
        <div class="flex items-center justify-between">
          <p class="text-xs font-semibold uppercase tracking-wide text-gray-500">Pontualidade</p>
          <font-awesome-icon :icon="faStopwatch" class="text-brand-600" />
        </div>
        <p class="mt-2 text-xl font-extrabold text-gray-900">{{ totals.onTime }}%</p>
        <p class="text-xs text-gray-500">média dos aprovados</p>
      </div>
      <div class="card-surface p-4">
        <div class="flex items-center justify-between">
          <p class="text-xs font-semibold uppercase tracking-wide text-gray-500">Na fila</p>
          <font-awesome-icon :icon="faUserShield" class="text-tomato-600" />
        </div>
        <p class="mt-2 text-xl font-extrabold text-gray-900">{{ counts.pending }}</p>
        <p class="text-xs text-gray-500">cadastros aguardando</p>
      </div>
    </div>

    <div class="card-surface p-4">
      <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div class="flex gap-1 overflow-x-auto rounded-full border border-gray-200 bg-gray-50 p-1">
          <button
            v-for="option in filters"
            :key="option.value"
            type="button"
            class="shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition"
            :class="
              filter === option.value
                ? 'bg-white text-brand-800 shadow-sm'
                : 'text-gray-500 hover:text-gray-800'
            "
            @click="filter = option.value"
          >
            {{ option.label }} {{ counts[option.value] }}
          </button>
        </div>

        <label class="flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-2">
          <font-awesome-icon :icon="faMagnifyingGlass" class="text-xs text-gray-400" />
          <input
            v-model="query"
            type="search"
            placeholder="Nome, cidade ou veículo…"
            aria-label="Buscar entregadores"
            class="w-full bg-transparent text-sm outline-none sm:w-52"
          />
        </label>
      </div>
    </div>

    <div
      v-if="!filtered.length"
      class="rounded-card border border-dashed border-gray-200 bg-white p-10 text-center"
    >
      <span class="mx-auto grid h-12 w-12 place-items-center rounded-full bg-brand-50 text-brand-700">
        <font-awesome-icon :icon="faMotorcycle" />
      </span>
      <p class="mt-3 text-sm font-semibold text-gray-900">Nenhum entregador neste filtro</p>
      <p class="mt-1 text-xs text-gray-500">Ajuste a busca ou escolha outra etapa.</p>
    </div>

    <ul v-else class="grid gap-3 lg:grid-cols-2">
      <li v-for="entry in filtered" :key="entry.id" class="card-surface p-4">
        <div class="flex items-start gap-3">
          <span class="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700">
            <font-awesome-icon :icon="vehicleIcons[entry.vehicle]" />
          </span>
          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-center gap-2">
              <p class="text-sm font-bold text-gray-900">{{ entry.name }}</p>
              <BaseBadge :tone="statusTones[entry.status]">{{ statusLabels[entry.status] }}</BaseBadge>
            </div>
            <p class="mt-0.5 text-xs text-gray-500">
              {{ entry.vehicle }} · {{ entry.city }}
              <span v-if="entry.rating">· <font-awesome-icon :icon="faStar" class="text-[9px] text-amber-500" /> {{ entry.rating.toFixed(1) }}</span>
            </p>
          </div>
        </div>

        <div v-if="entry.status === 'approved'" class="mt-3 grid grid-cols-3 gap-2 rounded-lg bg-gray-50 px-3 py-2 text-center">
          <div>
            <p class="text-[10px] uppercase tracking-wide text-gray-500">Entregas</p>
            <p class="text-sm font-bold text-gray-900">{{ entry.deliveries }}</p>
          </div>
          <div>
            <p class="text-[10px] uppercase tracking-wide text-gray-500">No prazo</p>
            <p class="text-sm font-bold text-gray-900">{{ entry.onTimeRate }}%</p>
          </div>
          <div>
            <p class="text-[10px] uppercase tracking-wide text-gray-500">Ganhos</p>
            <p class="text-sm font-bold text-gray-900">{{ brl(entry.earnings) }}</p>
          </div>
        </div>

        <div v-if="entry.status === 'approved'" class="mt-2">
          <div class="h-1.5 overflow-hidden rounded-full bg-gray-100">
            <div class="h-full rounded-full bg-brand-500" :style="{ width: `${entry.onTimeRate}%` }" />
          </div>
          <p class="mt-1 text-[10px] text-gray-500">Pontualidade nos últimos 30 dias</p>
        </div>

        <div class="mt-3 flex flex-wrap gap-1.5">
          <template v-if="entry.status === 'pending'">
            <button
              type="button"
              class="inline-flex h-8 items-center gap-1.5 rounded-full bg-brand-600 px-3 text-xs font-semibold text-white hover:bg-brand-700"
              @click="act(entry, 'approved')"
            >
              <font-awesome-icon :icon="faCircleCheck" class="text-[9px]" />
              Aprovar
            </button>
            <button
              type="button"
              class="inline-flex h-8 items-center gap-1.5 rounded-full border border-tomato-200 px-3 text-xs font-semibold text-tomato-700 hover:bg-tomato-50"
              @click="act(entry, 'suspended')"
            >
              Recusar
            </button>
          </template>
          <button
            v-else-if="entry.status === 'approved'"
            type="button"
            class="inline-flex h-8 items-center gap-1.5 rounded-full border border-gray-200 px-3 text-xs font-semibold text-gray-700 hover:border-tomato-300 hover:text-tomato-700"
            @click="act(entry, 'suspended')"
          >
            Suspender
          </button>
          <button
            v-else
            type="button"
            class="inline-flex h-8 items-center gap-1.5 rounded-full border border-brand-200 px-3 text-xs font-semibold text-brand-800 hover:border-brand-400"
            @click="act(entry, 'approved')"
          >
            <font-awesome-icon :icon="faRotateLeft" class="text-[9px]" />
            Reativar
          </button>
        </div>
      </li>
    </ul>
  </div>
</template>
