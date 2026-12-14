<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import {
  faArrowRight,
  faCalendarCheck,
  faPause,
  faPlay,
  faSeedling,
  faTruckFast,
  faXmark,
} from '@fortawesome/free-solid-svg-icons'
import { useSubscriptionsStore } from '@/stores/subscriptions'
import { brl } from '@/services/format'
import { formatNextDelivery } from '@/services/orders'
import BaseBadge from '@/components/ui/BaseBadge.vue'

const subscriptions = useSubscriptionsStore()
const notice = ref('')
const confirmingCancel = ref<string | null>(null)
const nextDelivery = formatNextDelivery()

const active = computed(() => subscriptions.active)

const history = [
  { id: 'h1', name: 'Cesta da Semana', date: '05/12/2026', price: 89, status: 'Entregue' },
  { id: 'h2', name: 'Cesta da Semana', date: '28/11/2026', price: 89, status: 'Entregue' },
]

function flash(message: string) {
  notice.value = message
  window.setTimeout(() => (notice.value = ''), 4000)
}

function pause(id: string) {
  subscriptions.pause(id)
  flash('Assinatura pausada. Você pode retomar quando quiser.')
}

function resume(id: string) {
  subscriptions.resume(id)
  flash('Assinatura retomada. A próxima cesta já está na fila.')
}

function cancel(id: string) {
  subscriptions.cancel(id)
  confirmingCancel.value = null
  flash('Assinatura cancelada. Sentiremos falta de você na feira!')
}
</script>

<template>
  <div class="container-page py-8 lg:py-10">
    <nav class="text-xs text-gray-500" aria-label="Trilha de navegação">
      <RouterLink to="/" class="hover:text-brand-700">Início</RouterLink>
      <span class="mx-1.5">/</span>
      <RouterLink :to="{ name: 'conta' }" class="hover:text-brand-700">Minha conta</RouterLink>
      <span class="mx-1.5">/</span>
      <span class="text-gray-700">Minhas assinaturas</span>
    </nav>

    <div class="mt-3 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 class="text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
          Minhas assinaturas
        </h1>
        <p class="mt-1 text-sm text-gray-600">
          Gerencie suas cestas semanais: pause, retome ou cancele quando precisar.
        </p>
      </div>
      <RouterLink
        :to="{ name: 'cestas' }"
        class="inline-flex h-10 items-center gap-2 rounded-full border border-brand-200 px-4 text-sm font-semibold text-brand-800 hover:border-brand-400"
      >
        <font-awesome-icon :icon="faSeedling" />
        Ver cestas disponíveis
      </RouterLink>
    </div>

    <div
      v-if="notice"
      class="mt-5 rounded-card border border-brand-200 bg-brand-50 px-4 py-3 text-sm font-medium text-brand-800"
      aria-live="polite"
    >
      {{ notice }}
    </div>

    <div
      v-if="!active.length"
      class="mt-6 rounded-card border border-dashed border-gray-200 bg-white px-6 py-16 text-center"
    >
      <span class="mx-auto grid h-16 w-16 place-items-center rounded-full bg-brand-50 text-2xl text-brand-700">
        <font-awesome-icon :icon="faCalendarCheck" />
      </span>
      <h2 class="mt-4 text-lg font-semibold text-gray-900">Nenhuma assinatura ativa</h2>
      <p class="mx-auto mt-1 max-w-sm text-sm text-gray-600">
        Assine uma cesta semanal e receba o melhor da colheita sem precisar escolher item por item.
      </p>
      <RouterLink
        :to="{ name: 'cestas' }"
        class="mt-5 inline-flex h-11 items-center gap-2 rounded-full bg-brand-600 px-5 text-sm font-semibold text-white hover:bg-brand-700"
      >
        Escolher uma cesta
        <font-awesome-icon :icon="faArrowRight" />
      </RouterLink>
    </div>

    <div v-else class="mt-6 grid gap-5 md:grid-cols-2">
      <article
        v-for="basket in active"
        :key="basket.id"
        class="flex flex-col overflow-hidden rounded-card border border-gray-100 bg-white shadow-soft"
      >
        <div class="relative h-40 overflow-hidden">
          <img :src="basket.image" :alt="basket.name" class="h-full w-full object-cover" />
          <BaseBadge
            :tone="basket.paused ? 'neutral' : 'brand'"
            class="absolute left-3 top-3 bg-white/95 ring-0"
          >
            <font-awesome-icon :icon="basket.paused ? faPause : faCalendarCheck" />
            {{ basket.paused ? 'Pausada' : 'Ativa' }}
          </BaseBadge>
        </div>

        <div class="flex flex-1 flex-col p-5">
          <p class="text-xs text-gray-500">{{ basket.producer?.name }}</p>
          <h2 class="mt-1 font-semibold text-gray-900">{{ basket.name }}</h2>
          <p class="mt-1 text-xs text-gray-500">Serve {{ basket.serves }} · {{ basket.frequency }}</p>

          <div class="mt-3 flex flex-wrap gap-1.5">
            <span
              v-for="item in basket.items.slice(0, 4)"
              :key="item"
              class="rounded-full bg-gray-50 px-2.5 py-1 text-[11px] text-gray-600"
            >
              {{ item }}
            </span>
            <span
              v-if="basket.items.length > 4"
              class="rounded-full bg-gray-50 px-2.5 py-1 text-[11px] text-gray-600"
            >
              +{{ basket.items.length - 4 }}
            </span>
          </div>

          <div class="mt-4 flex items-center justify-between rounded-xl bg-brand-50/60 px-3 py-2 text-sm">
            <span class="flex items-center gap-2 text-brand-800">
              <font-awesome-icon :icon="faTruckFast" />
              {{ basket.paused ? 'Retoma em' : 'Próxima entrega' }}
            </span>
            <span class="font-semibold text-gray-900">{{ nextDelivery }}</span>
          </div>

          <div class="mt-auto flex items-end justify-between gap-3 pt-4">
            <p>
              <span class="text-lg font-bold text-gray-900">{{ brl(basket.price) }}</span>
              <span class="text-xs text-gray-500">/ entrega</span>
            </p>

            <div class="flex gap-2">
              <button
                type="button"
                class="inline-flex h-10 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition"
                :class="
                  basket.paused
                    ? 'border-brand-200 text-brand-800 hover:border-brand-400'
                    : 'border-gray-200 text-gray-700 hover:border-brand-300'
                "
                @click="basket.paused ? resume(basket.id) : pause(basket.id)"
              >
                <font-awesome-icon :icon="basket.paused ? faPlay : faPause" />
                {{ basket.paused ? 'Retomar' : 'Pausar' }}
              </button>
            </div>
          </div>

          <div class="mt-3 border-t border-gray-100 pt-3">
            <div v-if="confirmingCancel !== basket.id" class="text-right">
              <button
                type="button"
                class="text-xs font-medium text-gray-500 hover:text-tomato-600 hover:underline"
                @click="confirmingCancel = basket.id"
              >
                Cancelar assinatura
              </button>
            </div>
            <div v-else class="flex justify-end gap-2">
              <button
                type="button"
                class="inline-flex h-9 items-center gap-1.5 rounded-full bg-tomato-600 px-3 text-xs font-semibold text-white hover:bg-tomato-700"
                @click="cancel(basket.id)"
              >
                <font-awesome-icon :icon="faXmark" />
                Confirmar
              </button>
              <button
                type="button"
                class="inline-flex h-9 items-center rounded-full border border-gray-200 px-3 text-xs font-semibold text-gray-700"
                @click="confirmingCancel = null"
              >
                Voltar
              </button>
            </div>
          </div>
        </div>
      </article>
    </div>

    <section class="mt-10">
      <h2 class="text-lg font-bold text-gray-900">Histórico de cestas</h2>
      <p class="text-sm text-gray-600">Entregas simuladas das últimas semanas.</p>

      <ul class="mt-4 divide-y divide-gray-100 overflow-hidden rounded-card border border-gray-100 bg-white shadow-soft">
        <li
          v-for="entry in history"
          :key="entry.id"
          class="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
        >
          <div class="flex items-center gap-3">
            <span class="grid h-10 w-10 place-items-center rounded-full bg-brand-50 text-brand-700">
              <font-awesome-icon :icon="faSeedling" />
            </span>
            <div>
              <p class="text-sm font-medium text-gray-900">{{ entry.name }}</p>
              <p class="text-xs text-gray-500">Entregue em {{ entry.date }}</p>
            </div>
          </div>
          <div class="flex items-center gap-3">
            <BaseBadge tone="success">{{ entry.status }}</BaseBadge>
            <span class="text-sm font-semibold text-gray-900">{{ brl(entry.price) }}</span>
          </div>
        </li>
      </ul>
    </section>

    <p class="mt-6 text-xs leading-relaxed text-gray-500">
      Protótipo de frontend: pausas, retomadas e cancelamentos são simulados e ficam salvos
      apenas neste navegador.
    </p>
  </div>
</template>
