<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import {
  faArrowRight,
  faCalendarCheck,
  faCheck,
  faLeaf,
  faPause,
  faPlay,
  faTruckFast,
} from '@fortawesome/free-solid-svg-icons'
import { useCatalogStore } from '@/stores/catalog'
import { useAuthStore } from '@/stores/auth'
import { useSubscriptionsStore } from '@/stores/subscriptions'
import { brl } from '@/services/format'
import BaseBadge from '@/components/ui/BaseBadge.vue'

const catalog = useCatalogStore()
const auth = useAuthStore()
const subscriptions = useSubscriptionsStore()
const router = useRouter()

const notice = ref('')

const baskets = computed(() =>
  catalog.allBaskets.map((basket) => ({
    ...basket,
    producer: catalog.producerById(basket.producerId),
  })),
)

const isSubscribed = (id: string) => subscriptions.isActive(id)
const isPaused = (id: string) => subscriptions.isPaused(id)

function ctaLabel(id: string) {
  if (!isSubscribed(id)) return 'Assinar'
  return isPaused(id) ? 'Retomar' : 'Pausar'
}

function ctaIcon(id: string) {
  if (!isSubscribed(id)) return faArrowRight
  return isPaused(id) ? faPlay : faPause
}

function subscribe(id: string) {
  if (!auth.isLoggedIn) {
    router.push({ name: 'entrar', query: { redirect: '/cestas' } })
    return
  }
  const wasPaused = isPaused(id)
  const wasActive = isSubscribed(id)
  const state = subscriptions.toggle(id)
  notice.value =
    state === 'paused'
      ? 'Assinatura pausada. Sua cesta volta quando você quiser.'
      : wasPaused
        ? 'Assinatura retomada. A próxima entrega já está confirmada.'
        : wasActive
          ? 'Assinatura atualizada.'
          : 'Assinatura ativada. Você recebe toda semana e pode pausar quando quiser.'
  window.setTimeout(() => (notice.value = ''), 4000)
}

const steps = [
  { icon: faCalendarCheck, title: 'Escolha a cesta', text: 'Tamanho e frequência (semanal ou quinzenal).' },
  { icon: faLeaf, title: 'O produtor colhe', text: 'A cesta é montada com o melhor da semana.' },
  { icon: faTruckFast, title: 'Chega na sua casa', text: 'Entrega ou retirada, no dia que você escolher.' },
]
</script>

<template>
  <div>
    <section class="bg-brand-900 py-12 text-white lg:py-16">
      <div class="container-page">
        <BaseBadge tone="inverse">
          <font-awesome-icon :icon="faCalendarCheck" />
          Assinatura semanal
        </BaseBadge>
        <h1 class="mt-4 max-w-3xl text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
          Uma cesta por semana, do jeito que a feira faz
        </h1>
        <p class="mt-3 max-w-2xl text-sm leading-relaxed text-brand-100 sm:text-base">
          O produtor escolhe o que está no ponto e monta a cesta. Você ganha variedade,
          preço justo e a tranquilidade de não precisar escolher item por item.
        </p>

        <div class="mt-8 grid gap-4 sm:grid-cols-3">
          <div v-for="(step, index) in steps" :key="step.title" class="flex gap-3 rounded-2xl bg-brand-800/60 p-4">
            <span class="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-700 text-brand-100">
              <font-awesome-icon :icon="step.icon" />
            </span>
            <div>
              <p class="text-xs font-semibold text-brand-300">Passo 0{{ index + 1 }}</p>
              <p class="text-sm font-semibold">{{ step.title }}</p>
              <p class="mt-0.5 text-xs leading-relaxed text-brand-200">{{ step.text }}</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <div class="container-page py-10 lg:py-14">
      <div
        v-if="notice"
        class="mb-6 rounded-card border border-brand-200 bg-brand-50 px-4 py-3 text-sm font-medium text-brand-800"
      >
        {{ notice }}
      </div>

      <div
        v-if="subscriptions.count"
        class="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-card border border-brand-100 bg-brand-50/60 px-4 py-3 text-sm text-brand-900"
      >
        <p>
          Você acompanha <strong>{{ subscriptions.count }}</strong>
          {{ subscriptions.count === 1 ? 'cesta' : 'cestas' }}
          ({{ subscriptions.runningCount }} {{ subscriptions.runningCount === 1 ? 'ativa' : 'ativas' }}).
        </p>
        <RouterLink to="/conta/assinatura" class="font-semibold text-brand-700 hover:underline">
          Gerenciar assinaturas
        </RouterLink>
      </div>

      <div class="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        <article
          v-for="basket in baskets"
          :key="basket.id"
          class="flex flex-col overflow-hidden rounded-card border border-gray-100 bg-white shadow-soft"
        >
          <div class="relative h-44 overflow-hidden">
            <img :src="basket.image" :alt="basket.name" loading="lazy" class="h-full w-full object-cover" />
            <BaseBadge tone="brand" class="absolute left-3 top-3 bg-white/95 ring-0">
              {{ basket.frequency }}
            </BaseBadge>
            <BaseBadge v-if="isSubscribed(basket.id)" :tone="isPaused(basket.id) ? 'neutral' : 'brand'" class="absolute right-3 top-3">
              <font-awesome-icon :icon="isPaused(basket.id) ? faPause : faCheck" />
              {{ isPaused(basket.id) ? 'Pausada' : 'Ativa' }}
            </BaseBadge>
          </div>

          <div class="flex flex-1 flex-col p-5">
            <p class="text-xs text-gray-500">{{ basket.producer?.name }}</p>
            <h2 class="mt-1 font-semibold text-gray-900">{{ basket.name }}</h2>
            <p class="mt-1 text-xs text-gray-500">Serve {{ basket.serves }}</p>

            <ul class="mt-3 flex flex-wrap gap-1.5">
              <li
                v-for="item in basket.items"
                :key="item"
                class="rounded-full bg-gray-50 px-2.5 py-1 text-[11px] text-gray-600"
              >
                {{ item }}
              </li>
            </ul>

            <div class="mt-4">
              <div class="flex items-center justify-between text-[11px] text-gray-500">
                <span>{{ basket.subscribers }} assinantes</span>
                <span>máx. {{ basket.maxSubscribers }}</span>
              </div>
              <div class="mt-1 h-1.5 overflow-hidden rounded-full bg-gray-100">
                <div
                  class="h-full rounded-full bg-brand-500"
                  :style="{ width: `${Math.min(100, (basket.subscribers / basket.maxSubscribers) * 100)}%` }"
                />
              </div>
            </div>

            <div class="mt-auto flex items-end justify-between gap-3 pt-4">
              <p>
                <span class="text-lg font-bold text-gray-900">{{ brl(basket.price) }}</span>
                <span class="text-xs text-gray-500">/ entrega</span>
              </p>
              <button
                type="button"
                class="inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-semibold transition"
                :class="
                  isSubscribed(basket.id) && !isPaused(basket.id)
                    ? 'border border-tomato-200 bg-tomato-50 text-tomato-700'
                    : 'bg-brand-600 text-white hover:bg-brand-700'
                "
                @click="subscribe(basket.id)"
              >
                <font-awesome-icon :icon="ctaIcon(basket.id)" />
                {{ ctaLabel(basket.id) }}
              </button>
            </div>
          </div>
        </article>
      </div>

      <div class="mt-10 rounded-card border border-gray-100 bg-gray-50 p-6 text-center">
        <h2 class="text-lg font-semibold text-gray-900">Prefere montar sua própria cesta?</h2>
        <p class="mt-1 text-sm text-gray-600">No mercado você escolhe item por item, sem assinatura.</p>
        <RouterLink
          to="/mercado"
          class="mt-4 inline-flex h-11 items-center gap-2 rounded-full border border-brand-200 bg-white px-5 text-sm font-semibold text-brand-800 hover:border-brand-400"
        >
          Ir ao mercado
          <font-awesome-icon :icon="faArrowRight" class="text-xs" />
        </RouterLink>
      </div>
    </div>
  </div>
</template>
