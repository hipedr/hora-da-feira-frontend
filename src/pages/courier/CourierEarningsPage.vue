<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import {
  faArrowRight,
  faCalendarDay,
  faCircleInfo,
  faClockRotateLeft,
  faMotorcycle,
  faRoute,
  faSackDollar,
  faWallet,
} from '@fortawesome/free-solid-svg-icons'
import { useCourierStore } from '@/stores/courier'
import { brl, decimal } from '@/services/format'
import BaseBadge from '@/components/ui/BaseBadge.vue'

type Period = '7' | '30' | 'all'

const store = useCourierStore()
const period = ref<Period>('7')

const periods: Array<{ value: Period; label: string }> = [
  { value: '7', label: '7 dias' },
  { value: '30', label: '30 dias' },
  { value: 'all', label: 'Tudo' },
]

const filtered = computed(() => {
  if (period.value === 'all') return store.completedRuns
  const days = Number(period.value)
  const start = new Date()
  start.setDate(start.getDate() - (days - 1))
  start.setHours(0, 0, 0, 0)
  return store.completedRuns.filter((run) => new Date(run.completedAt) >= start)
})

const filteredTotal = computed(() => filtered.value.reduce((sum, run) => sum + run.payout, 0))
const filteredDistance = computed(() =>
  filtered.value.reduce((sum, run) => sum + run.distanceKm, 0),
)
const filteredAverage = computed(() =>
  filtered.value.length ? filteredTotal.value / filtered.value.length : 0,
)

const weekDays = computed(() => {
  const days: Array<{ label: string; date: string; total: number; count: number }> = []
  for (let offset = 6; offset >= 0; offset -= 1) {
    const date = new Date()
    date.setDate(date.getDate() - offset)
    const key = date.toDateString()
    const runs = store.completedRuns.filter(
      (run) => new Date(run.completedAt).toDateString() === key,
    )
    days.push({
      label: new Intl.DateTimeFormat('pt-BR', { weekday: 'short' })
        .format(date)
        .replace('.', ''),
      date: new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit' }).format(date),
      total: runs.reduce((sum, run) => sum + run.payout, 0),
      count: runs.length,
    })
  }
  return days
})

const maxDay = computed(() => Math.max(1, ...weekDays.value.map((day) => day.total)))

function formatDay(iso: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso))
}
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 class="text-xl font-bold text-gray-900">Ganhos</h2>
        <p class="text-sm text-gray-600">Repasses simulados das suas entregas concluídas.</p>
      </div>
      <RouterLink
        to="/entregador"
        class="inline-flex h-10 items-center gap-2 rounded-full border border-brand-200 bg-white px-4 text-sm font-semibold text-brand-800 hover:border-brand-400"
      >
        <font-awesome-icon :icon="faRoute" />
        Ver corridas
      </RouterLink>
    </div>

    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <div class="card-surface p-4">
        <div class="flex items-center justify-between">
          <p class="text-xs font-semibold uppercase tracking-wide text-gray-500">Hoje</p>
          <font-awesome-icon :icon="faCalendarDay" class="text-brand-600" />
        </div>
        <p class="mt-2 text-2xl font-extrabold text-gray-900">{{ brl(store.todayEarnings) }}</p>
        <p class="text-xs text-gray-500">{{ store.todayCount }} entregas concluídas</p>
      </div>
      <div class="card-surface p-4">
        <div class="flex items-center justify-between">
          <p class="text-xs font-semibold uppercase tracking-wide text-gray-500">Últimos 7 dias</p>
          <font-awesome-icon :icon="faWallet" class="text-brand-600" />
        </div>
        <p class="mt-2 text-2xl font-extrabold text-gray-900">{{ brl(store.weekEarnings) }}</p>
        <p class="text-xs text-gray-500">semana móvel</p>
      </div>
      <div class="card-surface p-4">
        <div class="flex items-center justify-between">
          <p class="text-xs font-semibold uppercase tracking-wide text-gray-500">Total</p>
          <font-awesome-icon :icon="faSackDollar" class="text-brand-600" />
        </div>
        <p class="mt-2 text-2xl font-extrabold text-gray-900">{{ brl(store.totalEarnings) }}</p>
        <p class="text-xs text-gray-500">{{ store.completedRuns.length }} corridas no histórico</p>
      </div>
      <div class="card-surface p-4">
        <div class="flex items-center justify-between">
          <p class="text-xs font-semibold uppercase tracking-wide text-gray-500">Média por corrida</p>
          <font-awesome-icon :icon="faMotorcycle" class="text-brand-600" />
        </div>
        <p class="mt-2 text-2xl font-extrabold text-gray-900">{{ brl(store.averagePayout) }}</p>
        <p class="text-xs text-gray-500">histórico simulado</p>
      </div>
    </div>

    <section class="card-surface p-5">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 class="font-bold text-gray-900">Últimos 7 dias</h3>
          <p class="text-xs text-gray-500">Quanto você recebeu por dia.</p>
        </div>
        <BaseBadge tone="brand">
          {{ brl(store.weekEarnings) }} na semana
        </BaseBadge>
      </div>

      <div class="mt-5 flex h-40 items-end gap-2 sm:gap-3">
          <div
            v-for="day in weekDays"
            :key="day.date"
            class="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5"
          >
          <p class="text-[10px] font-semibold text-gray-600">
            {{ day.total ? brl(day.total) : '—' }}
          </p>
          <div
            class="w-full rounded-t-md transition-[height]"
            :class="day.total ? 'bg-brand-500' : 'bg-gray-100'"
            :style="{ height: `${Math.max(4, (day.total / maxDay) * 70)}%` }"
            :title="`${day.count} corridas em ${day.date}`"
          />
          <span class="text-[10px] font-medium capitalize text-gray-500">{{ day.label }}</span>
        </div>
      </div>
    </section>

    <section class="card-surface p-5">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 class="font-bold text-gray-900">Histórico de corridas</h3>
          <p class="text-xs text-gray-500">Entregas concluídas neste navegador.</p>
        </div>
        <div class="flex rounded-full border border-gray-200 bg-gray-50 p-1">
          <button
            v-for="option in periods"
            :key="option.value"
            type="button"
            class="rounded-full px-3 py-1.5 text-xs font-semibold transition"
            :class="
              period === option.value
                ? 'bg-white text-brand-800 shadow-sm'
                : 'text-gray-500 hover:text-gray-800'
            "
            @click="period = option.value"
          >
            {{ option.label }}
          </button>
        </div>
      </div>

      <div class="mt-4 grid gap-3 sm:grid-cols-3">
        <div class="rounded-lg bg-gray-50 px-3 py-2">
          <p class="text-[11px] font-medium text-gray-500">Corridas</p>
          <p class="text-sm font-bold text-gray-900">{{ filtered.length }}</p>
        </div>
        <div class="rounded-lg bg-gray-50 px-3 py-2">
          <p class="text-[11px] font-medium text-gray-500">Distância</p>
          <p class="text-sm font-bold text-gray-900">{{ decimal(filteredDistance) }} km</p>
        </div>
        <div class="rounded-lg bg-gray-50 px-3 py-2">
          <p class="text-[11px] font-medium text-gray-500">Média</p>
          <p class="text-sm font-bold text-gray-900">{{ brl(filteredAverage) }}</p>
        </div>
      </div>

      <div
        v-if="!filtered.length"
        class="mt-4 rounded-card border border-dashed border-gray-200 p-8 text-center"
      >
        <span class="mx-auto grid h-12 w-12 place-items-center rounded-full bg-brand-50 text-brand-700">
          <font-awesome-icon :icon="faClockRotateLeft" />
        </span>
        <p class="mt-3 text-sm font-semibold text-gray-900">Nenhuma corrida neste período</p>
        <p class="mt-1 text-xs text-gray-500">Aceite uma corrida no painel para começar a ganhar.</p>
      </div>

      <ul v-else class="mt-4 divide-y divide-gray-100">
        <li
          v-for="run in filtered"
          :key="run.id"
          class="flex flex-wrap items-center gap-3 py-3 first:pt-0 last:pb-0"
        >
          <span class="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700">
            <font-awesome-icon :icon="faMotorcycle" class="text-sm" />
          </span>
          <div class="min-w-0 flex-1">
            <p class="text-sm font-semibold text-gray-900">#{{ run.orderId }}</p>
            <p class="text-xs text-gray-500">
              {{ run.customer }} · {{ decimal(run.distanceKm) }} km · {{ formatDay(run.completedAt) }}
            </p>
          </div>
          <p class="text-sm font-extrabold text-gray-900">{{ brl(run.payout) }}</p>
        </li>
      </ul>

      <p class="mt-4 flex items-start gap-2 rounded-lg bg-brand-50 px-3 py-2 text-[11px] leading-relaxed text-brand-800">
        <font-awesome-icon :icon="faCircleInfo" class="mt-0.5" />
        Valores de demonstração. O repasse é calculado com taxa base, distância e ajuda de custo.
      </p>
    </section>

    <section class="rounded-card border border-dashed border-brand-300 bg-brand-50/50 p-5">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p class="text-xs font-semibold uppercase tracking-wide text-brand-700">Quer ganhar mais?</p>
          <p class="mt-1 text-sm text-gray-700">
            Fique disponível nos horários de pico e aceite corridas próximas da sua rota.
          </p>
        </div>
        <RouterLink
          to="/entregador"
          class="inline-flex h-10 items-center gap-2 rounded-full bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700"
        >
          Ver corridas
          <font-awesome-icon :icon="faArrowRight" class="text-xs" />
        </RouterLink>
      </div>
    </section>
  </div>
</template>
