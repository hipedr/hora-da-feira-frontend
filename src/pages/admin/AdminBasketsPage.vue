<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import {
  faArrowUpRightFromSquare,
  faCirclePause,
  faCirclePlay,
  faSeedling,
  faUsers,
  faWallet,
  faXmark,
} from '@fortawesome/free-solid-svg-icons'
import { useAdminStore, type BasketStatus } from '@/stores/admin'
import { brl } from '@/services/format'
import BaseBadge from '@/components/ui/BaseBadge.vue'

type Filter = 'todos' | BasketStatus

const store = useAdminStore()
const filter = ref<Filter>('todos')
const notice = ref('')

const filters: Array<{ value: Filter; label: string }> = [
  { value: 'todos', label: 'Todas' },
  { value: 'active', label: 'Ativas' },
  { value: 'paused', label: 'Pausadas' },
  { value: 'cancelled', label: 'Canceladas' },
]

const counts = computed(() => ({
  todos: store.basketPlans.length,
  active: store.basketPlans.filter((plan) => plan.status === 'active').length,
  paused: store.basketPlans.filter((plan) => plan.status === 'paused').length,
  cancelled: store.basketPlans.filter((plan) => plan.status === 'cancelled').length,
}))

const filtered = computed(() =>
  store.basketPlans.filter((plan) => filter.value === 'todos' || plan.status === filter.value),
)

const statusLabels: Record<BasketStatus, string> = {
  active: 'Ativa',
  paused: 'Pausada',
  cancelled: 'Cancelada',
}

const statusTones: Record<BasketStatus, 'success' | 'brand' | 'neutral'> = {
  active: 'success',
  paused: 'brand',
  cancelled: 'neutral',
}

function setStatus(id: string, status: BasketStatus, name: string) {
  store.setBasketStatus(id, status)
  const messages: Record<BasketStatus, string> = {
    active: `${name} reativada. Assinaturas voltam a ser cobradas.`,
    paused: `${name} pausada. Assinantes ficam sem cobrança neste ciclo.`,
    cancelled: `${name} cancelada. Nenhuma nova assinatura é aceita.`,
  }
  notice.value = messages[status]
  window.setTimeout(() => (notice.value = ''), 4000)
}
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 class="text-xl font-bold text-gray-900">Cestas e assinaturas</h2>
        <p class="text-sm text-gray-600">Planos semanais, assinantes, pausas e cancelamentos.</p>
      </div>
      <RouterLink
        to="/cestas"
        class="inline-flex h-10 items-center gap-2 rounded-full border border-brand-200 bg-white px-4 text-sm font-semibold text-brand-800 hover:border-brand-400"
      >
        <font-awesome-icon :icon="faArrowUpRightFromSquare" />
        Ver na loja
      </RouterLink>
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
          <p class="text-xs font-semibold uppercase tracking-wide text-gray-500">Planos</p>
          <font-awesome-icon :icon="faSeedling" class="text-brand-600" />
        </div>
        <p class="mt-2 text-xl font-extrabold text-gray-900">{{ store.basketSummary.plans }}</p>
        <p class="text-xs text-gray-500">{{ store.basketSummary.cancelled }} cancelados</p>
      </div>
      <div class="card-surface p-4">
        <div class="flex items-center justify-between">
          <p class="text-xs font-semibold uppercase tracking-wide text-gray-500">Assinantes</p>
          <font-awesome-icon :icon="faUsers" class="text-brand-600" />
        </div>
        <p class="mt-2 text-xl font-extrabold text-gray-900">{{ store.basketSummary.subscribers }}</p>
        <p class="text-xs text-gray-500">cestas por semana</p>
      </div>
      <div class="card-surface p-4">
        <div class="flex items-center justify-between">
          <p class="text-xs font-semibold uppercase tracking-wide text-gray-500">Receita recorrente</p>
          <font-awesome-icon :icon="faWallet" class="text-brand-600" />
        </div>
        <p class="mt-2 text-xl font-extrabold text-gray-900">{{ brl(store.basketSummary.mrr) }}</p>
        <p class="text-xs text-gray-500">estimativa mensal</p>
      </div>
      <div class="card-surface p-4">
        <div class="flex items-center justify-between">
          <p class="text-xs font-semibold uppercase tracking-wide text-gray-500">Pausadas</p>
          <font-awesome-icon :icon="faCirclePause" class="text-tomato-600" />
        </div>
        <p class="mt-2 text-xl font-extrabold text-gray-900">{{ store.basketSummary.paused }}</p>
        <p class="text-xs text-gray-500">sem cobrança neste ciclo</p>
      </div>
    </div>

    <div class="card-surface p-4">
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
    </div>

    <div
      v-if="!filtered.length"
      class="rounded-card border border-dashed border-gray-200 bg-white p-10 text-center"
    >
      <span class="mx-auto grid h-12 w-12 place-items-center rounded-full bg-brand-50 text-brand-700">
        <font-awesome-icon :icon="faSeedling" />
      </span>
      <p class="mt-3 text-sm font-semibold text-gray-900">Nenhuma cesta neste filtro</p>
      <p class="mt-1 text-xs text-gray-500">Escolha outro status para ver os planos.</p>
    </div>

    <ul v-else class="grid gap-4 lg:grid-cols-2">
      <li v-for="plan in filtered" :key="plan.id" class="card-surface overflow-hidden">
        <div class="flex gap-3 p-4">
          <img :src="plan.image" :alt="plan.name" class="h-20 w-20 shrink-0 rounded-lg object-cover" />
          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-center gap-2">
              <p class="text-sm font-bold text-gray-900">{{ plan.name }}</p>
              <BaseBadge :tone="statusTones[plan.status]">{{ statusLabels[plan.status] }}</BaseBadge>
            </div>
            <p class="mt-0.5 text-xs text-gray-500">
              {{ plan.producer?.name ?? 'Produtor' }} · {{ plan.frequency }} · {{ plan.serves }}
            </p>
            <p class="mt-1 text-sm font-bold text-brand-800">
              {{ brl(plan.price) }} <span class="text-xs font-normal text-gray-500">/ semana</span>
            </p>
          </div>
        </div>

        <div class="border-t border-gray-100 px-4 py-3">
          <div class="flex items-center justify-between text-xs">
            <span class="text-gray-600">
              <font-awesome-icon :icon="faUsers" class="mr-1 text-brand-600" />
              {{ plan.subscribers }} assinantes
            </span>
            <span class="text-gray-500">{{ plan.capacity }}% da capacidade</span>
          </div>
          <div class="mt-1.5 h-1.5 overflow-hidden rounded-full bg-gray-100">
            <div
              class="h-full rounded-full"
              :class="plan.capacity > 85 ? 'bg-tomato-500' : 'bg-brand-500'"
              :style="{ width: `${Math.min(100, plan.capacity)}%` }"
            />
          </div>
          <p class="mt-1 text-[11px] text-gray-500">Máximo de {{ plan.maxSubscribers }} assinantes por ciclo.</p>

          <ul class="mt-2 flex flex-wrap gap-1">
            <li
              v-for="item in plan.items"
              :key="item"
              class="rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-medium text-brand-800"
            >
              {{ item }}
            </li>
          </ul>

          <div class="mt-3 flex flex-wrap gap-1.5">
            <button
              v-if="plan.status === 'active'"
              type="button"
              class="inline-flex h-8 items-center gap-1.5 rounded-full border border-gray-200 px-3 text-xs font-semibold text-gray-700 hover:border-brand-300"
              @click="setStatus(plan.id, 'paused', plan.name)"
            >
              <font-awesome-icon :icon="faCirclePause" class="text-[9px]" />
              Pausar
            </button>
            <button
              v-if="plan.status !== 'active'"
              type="button"
              class="inline-flex h-8 items-center gap-1.5 rounded-full bg-brand-600 px-3 text-xs font-semibold text-white hover:bg-brand-700"
              @click="setStatus(plan.id, 'active', plan.name)"
            >
              <font-awesome-icon :icon="faCirclePlay" class="text-[9px]" />
              {{ plan.status === 'cancelled' ? 'Reativar' : 'Retomar' }}
            </button>
            <button
              v-if="plan.status !== 'cancelled'"
              type="button"
              class="inline-flex h-8 items-center gap-1.5 rounded-full border border-tomato-200 px-3 text-xs font-semibold text-tomato-700 hover:bg-tomato-50"
              @click="setStatus(plan.id, 'cancelled', plan.name)"
            >
              <font-awesome-icon :icon="faXmark" class="text-[9px]" />
              Cancelar
            </button>
          </div>
        </div>
      </li>
    </ul>

    <p class="rounded-card border border-dashed border-gray-200 bg-white px-4 py-3 text-[11px] leading-relaxed text-gray-500">
      Pausas e cancelamentos são simulados no admin. O produtor continua vendo o plano na área dele.
    </p>
  </div>
</template>
