<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import {
  faCalendarWeek,
  faCirclePause,
  faCirclePlay,
  faPlus,
  faSeedling,
  faUsers,
} from '@fortawesome/free-solid-svg-icons'
import { useProducerStore } from '@/stores/producer'
import { brl, capitalizeFirst } from '@/services/format'
import { formatNextDelivery } from '@/services/orders'
import BaseBadge from '@/components/ui/BaseBadge.vue'

const store = useProducerStore()

const activeBaskets = computed(() => store.baskets.filter((basket) => !basket.paused))
const totalSubscribers = computed(() =>
  store.baskets.reduce((sum, basket) => sum + basket.subscribers, 0),
)
const totalCapacity = computed(() =>
  store.baskets.reduce((sum, basket) => sum + basket.maxSubscribers, 0),
)
const nextDelivery = capitalizeFirst(formatNextDelivery())

function occupancy(subscribers: number, max: number) {
  if (!max) return 0
  return Math.min(100, Math.round((subscribers / max) * 100))
}
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 class="text-xl font-bold text-gray-900">Cestas semanais</h2>
        <p class="text-sm text-gray-600">Planos ativos, assinantes e pausas da semana.</p>
      </div>
      <RouterLink
        to="/produtor/cestas/nova"
        class="inline-flex h-10 items-center gap-2 rounded-full bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700"
      >
        <font-awesome-icon :icon="faPlus" />
        Nova cesta
      </RouterLink>
    </div>

    <div class="grid gap-4 sm:grid-cols-3">
      <div class="card-surface p-4">
        <p class="text-xs font-semibold uppercase tracking-wide text-gray-500">Planos ativos</p>
        <p class="mt-2 text-2xl font-extrabold text-gray-900">{{ activeBaskets.length }}</p>
        <p class="text-xs text-gray-500">de {{ store.baskets.length }} cadastrados</p>
      </div>
      <div class="card-surface p-4">
        <p class="text-xs font-semibold uppercase tracking-wide text-gray-500">Assinantes</p>
        <p class="mt-2 text-2xl font-extrabold text-gray-900">{{ totalSubscribers }}</p>
        <p class="text-xs text-gray-500">capacidade de {{ totalCapacity }}</p>
      </div>
      <div class="card-surface p-4">
        <p class="text-xs font-semibold uppercase tracking-wide text-gray-500">Próxima entrega</p>
        <p class="mt-2 text-sm font-bold text-gray-900">{{ nextDelivery }}</p>
        <p class="text-xs text-gray-500">Cestas fechadas na véspera, 18h</p>
      </div>
    </div>

    <div v-if="!store.baskets.length" class="rounded-card border border-dashed border-gray-200 bg-white px-6 py-14 text-center">
      <span class="mx-auto grid h-14 w-14 place-items-center rounded-full bg-brand-50 text-xl text-brand-700">
        <font-awesome-icon :icon="faSeedling" />
      </span>
      <p class="mt-4 font-semibold text-gray-900">Nenhuma cesta cadastrada</p>
      <p class="mx-auto mt-1 max-w-sm text-sm text-gray-600">
        Monte uma seleção da semana e receba assinaturas recorrentes.
      </p>
      <RouterLink
        to="/produtor/cestas/nova"
        class="mt-4 inline-flex h-10 items-center gap-2 rounded-full bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700"
      >
        <font-awesome-icon :icon="faPlus" />
        Montar primeira cesta
      </RouterLink>
    </div>

    <div v-else class="grid gap-4 md:grid-cols-2">
      <article
        v-for="basket in store.baskets"
        :key="basket.id"
        class="card-surface overflow-hidden"
        :class="basket.paused ? 'opacity-80' : ''"
      >
        <div class="relative h-32">
          <img :src="basket.image" :alt="basket.name" class="h-full w-full object-cover" />
          <div class="absolute inset-0 bg-linear-to-t from-black/55 to-transparent" />
          <div class="absolute inset-x-4 bottom-3 flex items-end justify-between gap-2">
            <h3 class="text-sm font-bold text-white">{{ basket.name }}</h3>
            <BaseBadge :tone="basket.paused ? 'neutral' : 'success'">
              {{ basket.paused ? 'Pausada' : 'Ativa' }}
            </BaseBadge>
          </div>
        </div>

        <div class="p-4">
          <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-600">
            <span class="inline-flex items-center gap-1.5">
              <font-awesome-icon :icon="faCalendarWeek" class="text-brand-600" />
              {{ basket.frequency }} · {{ basket.serves }}
            </span>
            <span class="text-base font-extrabold text-brand-800">{{ brl(basket.price) }}</span>
          </div>

          <p class="mt-2 line-clamp-2 text-xs leading-relaxed text-gray-600">
            {{ basket.items.join(' · ') }}
          </p>

          <div class="mt-3">
            <div class="flex items-center justify-between text-[11px] text-gray-500">
              <span class="inline-flex items-center gap-1">
                <font-awesome-icon :icon="faUsers" />
                {{ basket.subscribers }} de {{ basket.maxSubscribers }} assinantes
              </span>
              <span>{{ occupancy(basket.subscribers, basket.maxSubscribers) }}%</span>
            </div>
            <div class="mt-1 h-1.5 overflow-hidden rounded-full bg-gray-100">
              <div
                class="h-full rounded-full"
                :class="basket.subscribers >= basket.maxSubscribers ? 'bg-tomato-500' : 'bg-brand-500'"
                :style="{ width: `${occupancy(basket.subscribers, basket.maxSubscribers)}%` }"
              />
            </div>
          </div>

          <div class="mt-4 flex items-center justify-between gap-2 border-t border-gray-100 pt-3">
            <RouterLink to="/cestas" class="text-xs font-semibold text-brand-700 hover:underline">
              Ver na loja
            </RouterLink>
            <button
              type="button"
              class="inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold"
              :class="
                basket.paused
                  ? 'border-brand-200 text-brand-800 hover:border-brand-400'
                  : 'border-gray-200 text-gray-700 hover:border-tomato-300 hover:text-tomato-700'
              "
              @click="store.toggleBasket(basket.id)"
            >
              <font-awesome-icon :icon="basket.paused ? faCirclePlay : faCirclePause" class="text-[10px]" />
              {{ basket.paused ? 'Retomar plano' : 'Pausar plano' }}
            </button>
          </div>
        </div>
      </article>
    </div>
  </div>
</template>
