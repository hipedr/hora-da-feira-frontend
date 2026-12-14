<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import {
  faArrowRight,
  faBoxOpen,
  faCircleCheck,
  faCircleInfo,
  faClock,
  faLocationDot,
  faMotorcycle,
  faRoute,
  faSackDollar,
  faStore,
  faUser,
} from '@fortawesome/free-solid-svg-icons'
import type { OrderStatus } from '@/types'
import { useCourierStore, type CourierRun } from '@/stores/courier'
import { brl, decimal } from '@/services/format'
import { formatOrderDate, statusLabels } from '@/services/orders'
import BaseBadge from '@/components/ui/BaseBadge.vue'

const store = useCourierStore()
const router = useRouter()

const profile = computed(() => store.profile)
const activeRun = computed(() => store.activeRun)

function runStatusLabel(run: CourierRun) {
  return run.order.status === 'dispatched' ? 'Em rota' : 'Aguardando coleta'
}

function runStatusTone(run: CourierRun): 'brand' | 'tomato' {
  return run.order.status === 'dispatched' ? 'tomato' : 'brand'
}

function acceptRun(run: CourierRun) {
  if (store.accept(run.orderId)) {
    router.push({ name: 'entregador-entrega', params: { id: run.orderId } })
  }
}

function activeStatusLabel(status: OrderStatus) {
  if (status === 'dispatched') return 'A caminho do comprador'
  return 'A caminho da coleta'
}
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 class="text-xl font-bold text-gray-900">Painel do entregador</h2>
        <p class="text-sm text-gray-600">
          {{ profile.available ? 'Você está disponível para novas corridas.' : 'Fique disponível para receber corridas.' }}
        </p>
      </div>
      <RouterLink
        to="/entregador/ganhos"
        class="inline-flex h-10 items-center gap-2 rounded-full border border-brand-200 bg-white px-4 text-sm font-semibold text-brand-800 hover:border-brand-400"
      >
        <font-awesome-icon :icon="faSackDollar" />
        Ver ganhos
      </RouterLink>
    </div>

    <div
      v-if="!profile.available"
      class="flex flex-wrap items-center justify-between gap-3 rounded-card border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700"
    >
      <p class="flex items-center gap-2">
        <font-awesome-icon :icon="faCircleInfo" class="text-brand-600" />
        Você está offline. As corridas continuam listadas, mas só podem ser aceitas quando estiver disponível.
      </p>
      <button
        type="button"
        class="inline-flex h-8 items-center rounded-full bg-brand-600 px-3 text-xs font-semibold text-white hover:bg-brand-700"
        @click="store.setAvailable(true)"
      >
        Ficar disponível
      </button>
    </div>

    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <div class="card-surface p-4">
        <div class="flex items-center justify-between">
          <p class="text-xs font-semibold uppercase tracking-wide text-gray-500">Corridas disponíveis</p>
          <font-awesome-icon :icon="faRoute" class="text-brand-600" />
        </div>
        <p class="mt-2 text-2xl font-extrabold text-gray-900">{{ store.availableRuns.length }}</p>
        <p class="text-xs text-gray-500">na sua região</p>
      </div>
      <div class="card-surface p-4">
        <div class="flex items-center justify-between">
          <p class="text-xs font-semibold uppercase tracking-wide text-gray-500">Ganhos hoje</p>
          <font-awesome-icon :icon="faSackDollar" class="text-brand-600" />
        </div>
        <p class="mt-2 text-2xl font-extrabold text-gray-900">{{ brl(store.todayEarnings) }}</p>
        <p class="text-xs text-gray-500">
          {{ store.todayCount }} {{ store.todayCount === 1 ? 'entrega hoje' : 'entregas hoje' }}
        </p>
      </div>
      <div class="card-surface p-4">
        <div class="flex items-center justify-between">
          <p class="text-xs font-semibold uppercase tracking-wide text-gray-500">Média por corrida</p>
          <font-awesome-icon :icon="faMotorcycle" class="text-brand-600" />
        </div>
        <p class="mt-2 text-2xl font-extrabold text-gray-900">{{ brl(store.averagePayout) }}</p>
        <p class="text-xs text-gray-500">histórico simulado</p>
      </div>
      <div class="card-surface p-4">
        <div class="flex items-center justify-between">
          <p class="text-xs font-semibold uppercase tracking-wide text-gray-500">Entregas concluídas</p>
          <font-awesome-icon :icon="faCircleCheck" class="text-brand-600" />
        </div>
        <p class="mt-2 text-2xl font-extrabold text-gray-900">{{ store.completedRuns.length }}</p>
        <p class="text-xs text-gray-500">desde o início</p>
      </div>
    </div>

    <section v-if="activeRun" class="rounded-card border border-brand-200 bg-brand-50/70 p-5">
      <div class="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p class="text-[11px] font-bold uppercase tracking-wide text-brand-700">Corrida ativa</p>
          <p class="mt-1 text-lg font-extrabold text-brand-950">#{{ activeRun.orderId }}</p>
          <p class="mt-1 flex flex-wrap items-center gap-2 text-sm text-brand-900">
            <span class="inline-flex items-center gap-1">
              <font-awesome-icon :icon="faStore" />
              {{ activeRun.producerName }}
            </span>
            <font-awesome-icon :icon="faArrowRight" class="text-[10px]" />
            <span class="inline-flex items-center gap-1">
              <font-awesome-icon :icon="faUser" />
              {{ activeRun.order.customer.name }}
            </span>
          </p>
          <p class="mt-1 text-xs text-brand-800">
            {{ activeStatusLabel(activeRun.order.status) }} · {{ decimal(activeRun.distanceKm) }} km ·
            {{ activeRun.itemsCount }} itens
          </p>
        </div>
        <div class="text-right">
          <p class="text-2xl font-extrabold text-brand-900">{{ brl(activeRun.payout) }}</p>
          <RouterLink
            :to="{ name: 'entregador-entrega', params: { id: activeRun.orderId } }"
            class="mt-2 inline-flex h-10 items-center gap-2 rounded-full bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Continuar corrida
            <font-awesome-icon :icon="faArrowRight" class="text-xs" />
          </RouterLink>
        </div>
      </div>
    </section>

    <section class="card-surface p-5">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 class="font-bold text-gray-900">Corridas disponíveis</h3>
          <p class="text-xs text-gray-500">Coletas de pedidos com entrega pela plataforma.</p>
        </div>
        <BaseBadge :tone="profile.available ? 'success' : 'neutral'">
          {{ profile.available ? 'Disponível' : 'Offline' }}
        </BaseBadge>
      </div>

      <div v-if="!store.availableRuns.length" class="mt-4 rounded-card border border-dashed border-gray-200 p-8 text-center">
        <span class="mx-auto grid h-12 w-12 place-items-center rounded-full bg-brand-50 text-brand-700">
          <font-awesome-icon :icon="faBoxOpen" />
        </span>
        <p class="mt-3 text-sm font-semibold text-gray-900">Nenhuma corrida agora</p>
        <p class="mt-1 text-xs text-gray-500">
          Novos pedidos aparecem aqui assim que os produtores terminarem a separação.
        </p>
      </div>

      <ul v-else class="mt-4 space-y-3">
        <li
          v-for="run in store.availableRuns"
          :key="run.orderId"
          class="rounded-card border border-gray-100 p-4 transition hover:border-brand-200"
        >
          <div class="flex flex-wrap items-start justify-between gap-3">
            <div class="min-w-0">
              <div class="flex flex-wrap items-center gap-2">
                <p class="text-sm font-bold text-gray-900">#{{ run.orderId }}</p>
                <BaseBadge :tone="runStatusTone(run)">{{ runStatusLabel(run) }}</BaseBadge>
                <span class="inline-flex items-center gap-1 text-[11px] text-gray-500">
                  <font-awesome-icon :icon="faClock" class="text-[9px]" />
                  {{ run.order.windowLabel }}
                </span>
              </div>
              <p class="mt-2 flex flex-wrap items-center gap-1.5 text-sm text-gray-800">
                <span class="inline-flex items-center gap-1">
                  <font-awesome-icon :icon="faStore" class="text-brand-600" />
                  {{ run.producerName }}
                </span>
                <font-awesome-icon :icon="faArrowRight" class="text-[10px] text-gray-400" />
                <span class="inline-flex items-center gap-1">
                  <font-awesome-icon :icon="faLocationDot" class="text-tomato-500" />
                  {{ run.dropoff.label }}
                </span>
              </p>
              <p class="mt-1 text-xs text-gray-500">
                {{ decimal(run.distanceKm) }} km · {{ run.itemsCount }} itens ·
                {{ formatOrderDate(run.order.createdAt) }}
              </p>
            </div>
            <div class="text-right">
              <p class="text-lg font-extrabold text-gray-900">{{ brl(run.payout) }}</p>
              <button
                type="button"
                class="mt-1 inline-flex h-9 items-center gap-1.5 rounded-full bg-brand-600 px-3 text-xs font-semibold text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-gray-300"
                :disabled="!profile.available"
                @click="acceptRun(run)"
              >
                Aceitar corrida
                <font-awesome-icon :icon="faArrowRight" class="text-[9px]" />
              </button>
            </div>
          </div>
        </li>
      </ul>
    </section>

    <section class="grid gap-3 sm:grid-cols-3">
      <div class="rounded-card border border-gray-100 bg-white p-4 shadow-soft">
        <p class="text-xs font-semibold text-gray-900">1. Aceite</p>
        <p class="mt-1 text-xs leading-relaxed text-gray-600">Escolha uma corrida compatível com sua região.</p>
      </div>
      <div class="rounded-card border border-gray-100 bg-white p-4 shadow-soft">
        <p class="text-xs font-semibold text-gray-900">2. Colete</p>
        <p class="mt-1 text-xs leading-relaxed text-gray-600">Retire o pedido no produtor e confirme a coleta.</p>
      </div>
      <div class="rounded-card border border-gray-100 bg-white p-4 shadow-soft">
        <p class="text-xs font-semibold text-gray-900">3. Entregue</p>
        <p class="mt-1 text-xs leading-relaxed text-gray-600">Confirme a entrega e receba o repasse simulado.</p>
      </div>
    </section>
  </div>
</template>
