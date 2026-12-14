<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import {
  faArrowLeft,
  faBagShopping,
  faBoxOpen,
  faCheck,
  faCircleCheck,
  faCircleInfo,
  faClock,
  faLocationDot,
  faMotorcycle,
  faPhone,
  faRoute,
  faSackDollar,
  faStore,
  faTruckFast,
  faUser,
} from '@fortawesome/free-solid-svg-icons'
import { useCourierStore } from '@/stores/courier'
import { interpolate } from '@/mocks/geo'
import { brl, decimal } from '@/services/format'
import { formatOrderDate, statusLabels, statusTones } from '@/services/orders'
import BaseBadge from '@/components/ui/BaseBadge.vue'
import DeliveryMap from '@/components/tracking/DeliveryMap.vue'
import OrderTimeline from '@/components/orders/OrderTimeline.vue'

const route = useRoute()
const store = useCourierStore()

const id = computed(() => String(route.params.id))
const run = computed(() => store.runById(id.value))
const isActive = computed(() => store.activeOrderId === id.value)
const notice = ref('')
const delivered = ref(false)

const progress = ref(0.18)
let timer: number | undefined

const courierPoint = computed(() => {
  if (!run.value || run.value.order.status !== 'dispatched') return undefined
  return interpolate(run.value.pickup, run.value.dropoff, progress.value)
})

const deliveryCode = computed(() => {
  const digits = id.value.replace(/\D/g, '').slice(-4).padStart(4, '0')
  return `${digits.slice(0, 2)} ${digits.slice(2)}`
})

const itemCount = computed(() =>
  run.value ? run.value.order.items.reduce((sum, item) => sum + item.qty, 0) : 0,
)

const isPreparing = computed(() => run.value?.order.status === 'preparing')
const isDispatched = computed(() => run.value?.order.status === 'dispatched')

function accept() {
  if (!run.value) return
  if (!store.accept(run.value.orderId)) {
    notice.value = 'Fique disponível para aceitar corridas.'
    return
  }
  notice.value = 'Corrida aceita. Vá até a fazenda para coletar o pedido.'
  window.setTimeout(() => (notice.value = ''), 4000)
}

function confirmPickup() {
  if (!run.value) return
  const next = store.pickup(run.value.orderId)
  if (next === 'dispatched') {
    progress.value = 0.18
    notice.value = 'Coleta confirmada. O comprador já pode acompanhar você no mapa.'
    window.setTimeout(() => (notice.value = ''), 5000)
  }
}

function confirmDelivery() {
  if (!run.value) return
  const next = store.deliver(run.value.orderId)
  if (next === 'delivered') {
    delivered.value = true
    notice.value = ''
  }
}

watch(
  () => run.value?.order.status,
  (status) => {
    if (status === 'dispatched') progress.value = 0.18
  },
)

onMounted(() => {
  timer = window.setInterval(() => {
    if (run.value?.order.status === 'dispatched') {
      progress.value = Math.min(0.96, progress.value + 0.02)
    }
  }, 2500)
})

onBeforeUnmount(() => {
  if (timer) window.clearInterval(timer)
})
</script>

<template>
  <div class="space-y-5">
    <RouterLink
      to="/entregador"
      class="inline-flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-brand-700"
    >
      <font-awesome-icon :icon="faArrowLeft" class="text-xs" />
      Voltar para o painel
    </RouterLink>

    <div v-if="!run" class="rounded-card border border-dashed border-gray-200 bg-white px-6 py-14 text-center">
      <span class="mx-auto grid h-14 w-14 place-items-center rounded-full bg-brand-50 text-xl text-brand-700">
        <font-awesome-icon :icon="faBoxOpen" />
      </span>
      <p class="mt-4 font-semibold text-gray-900">Corrida não encontrada</p>
      <p class="mx-auto mt-1 max-w-sm text-sm text-gray-600">
        Esta entrega saiu da fila ou já foi concluída. Veja as corridas disponíveis no painel.
      </p>
      <RouterLink
        to="/entregador"
        class="mt-4 inline-flex h-10 items-center rounded-full bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700"
      >
        Ver painel
      </RouterLink>
    </div>

    <template v-else>
      <div
        v-if="notice"
        class="rounded-card border border-brand-200 bg-brand-50 px-4 py-3 text-sm font-medium text-brand-800"
        aria-live="polite"
      >
        {{ notice }}
      </div>

      <div
        v-if="delivered"
        class="rounded-card border border-brand-200 bg-brand-50 p-6 text-center"
      >
        <span class="mx-auto grid h-14 w-14 place-items-center rounded-full bg-brand-600 text-xl text-white">
          <font-awesome-icon :icon="faCircleCheck" />
        </span>
        <h2 class="mt-4 text-xl font-extrabold text-brand-950">Entrega concluída!</h2>
        <p class="mx-auto mt-1 max-w-md text-sm text-brand-900">
          O comprador foi avisado e o repasse de {{ brl(run.payout) }} entrou no seu histórico
          simulado.
        </p>
        <div class="mt-5 flex flex-wrap justify-center gap-2">
          <RouterLink
            to="/entregador/ganhos"
            class="inline-flex h-10 items-center gap-2 rounded-full bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700"
          >
            <font-awesome-icon :icon="faSackDollar" />
            Ver ganhos
          </RouterLink>
          <RouterLink
            to="/entregador"
            class="inline-flex h-10 items-center gap-2 rounded-full border border-brand-300 bg-white px-4 text-sm font-semibold text-brand-800 hover:border-brand-500"
          >
            <font-awesome-icon :icon="faRoute" />
            Novas corridas
          </RouterLink>
        </div>
      </div>

      <div v-else class="card-surface p-5">
        <div class="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div class="flex flex-wrap items-center gap-2">
              <h2 class="text-xl font-bold text-gray-900">Corrida #{{ run.orderId }}</h2>
              <BaseBadge :tone="statusTones[run.order.status]">{{ statusLabels[run.order.status] }}</BaseBadge>
              <BaseBadge tone="neutral">
                <font-awesome-icon :icon="faTruckFast" />
                Entrega pela plataforma
              </BaseBadge>
            </div>
            <p class="mt-1 text-sm text-gray-600">
              {{ formatOrderDate(run.order.createdAt) }} · {{ itemCount }} itens ·
              {{ decimal(run.distanceKm) }} km · {{ run.order.windowLabel }}
            </p>
          </div>
          <div class="text-right">
            <p class="text-[11px] font-semibold uppercase tracking-wide text-gray-500">Repasse</p>
            <p class="text-2xl font-extrabold text-gray-900">{{ brl(run.payout) }}</p>
          </div>
        </div>

        <div class="mt-5 flex flex-wrap gap-2">
          <button
            v-if="!isActive"
            type="button"
            class="inline-flex h-11 items-center gap-2 rounded-full bg-brand-600 px-5 text-sm font-semibold text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-gray-300"
            :disabled="!store.profile.available"
            @click="accept"
          >
            <font-awesome-icon :icon="faMotorcycle" />
            Aceitar corrida
          </button>
          <button
            v-else-if="isPreparing"
            type="button"
            class="inline-flex h-11 items-center gap-2 rounded-full bg-brand-600 px-5 text-sm font-semibold text-white hover:bg-brand-700"
            @click="confirmPickup"
          >
            <font-awesome-icon :icon="faStore" />
            Confirmar coleta na fazenda
          </button>
          <button
            v-else-if="isDispatched"
            type="button"
            class="inline-flex h-11 items-center gap-2 rounded-full bg-brand-600 px-5 text-sm font-semibold text-white hover:bg-brand-700"
            @click="confirmDelivery"
          >
            <font-awesome-icon :icon="faCheck" />
            Confirmar entrega
          </button>
          <RouterLink
            to="/entregador"
            class="inline-flex h-11 items-center gap-2 rounded-full border border-gray-200 px-5 text-sm font-semibold text-gray-700 hover:border-brand-300"
          >
            <font-awesome-icon :icon="faArrowLeft" />
            Voltar
          </RouterLink>
        </div>

        <p v-if="!isActive" class="mt-3 flex items-center gap-2 text-xs text-gray-500">
          <font-awesome-icon :icon="faCircleInfo" />
          Aceite a corrida para liberar a coleta e a confirmação de entrega.
        </p>
        <p v-else-if="isPreparing" class="mt-3 flex items-center gap-2 text-xs text-gray-500">
          <font-awesome-icon :icon="faCircleInfo" />
          Retire o pedido com {{ run.producerName }} e confirme a coleta para sair para entrega.
        </p>
      </div>

      <div class="grid gap-5 lg:grid-cols-[1fr_360px]">
        <div class="space-y-5">
          <section class="card-surface overflow-hidden">
            <div class="flex flex-wrap items-center justify-between gap-2 px-5 pb-1 pt-5">
              <div>
                <h2 class="text-lg font-bold text-gray-900">Rota da entrega</h2>
                <p class="text-xs text-gray-500">Fazenda → endereço do comprador</p>
              </div>
              <BaseBadge v-if="isDispatched" tone="tomato">
                <span class="h-1.5 w-1.5 animate-pulse rounded-full bg-tomato-600" />
                Em rota (simulado)
              </BaseBadge>
              <BaseBadge v-else-if="run.order.status === 'delivered'" tone="success">
                Entrega concluída
              </BaseBadge>
              <BaseBadge v-else tone="neutral">Aguardando coleta</BaseBadge>
            </div>
            <div class="mt-3 px-5 pb-5">
              <DeliveryMap
                :origin="run.pickup"
                :destination="run.dropoff"
                :courier="courierPoint"
                height="300px"
              />
              <p class="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-gray-500">
                <span class="inline-flex items-center gap-1.5">
                  <span class="h-2.5 w-2.5 rounded-full bg-brand-700" />
                  Coleta
                </span>
                <span class="inline-flex items-center gap-1.5">
                  <span class="h-2.5 w-2.5 rounded-full bg-tomato-500" />
                  Entrega
                </span>
                <span v-if="courierPoint" class="inline-flex items-center gap-1.5">
                  <span class="h-2.5 w-2.5 rounded-full bg-brand-500" />
                  Você
                </span>
              </p>
            </div>
          </section>

          <section class="grid gap-3 sm:grid-cols-2">
            <div class="card-surface p-5">
              <div class="flex items-center gap-2">
                <span class="grid h-9 w-9 place-items-center rounded-full bg-brand-50 text-brand-700">
                  <font-awesome-icon :icon="faStore" />
                </span>
                <div>
                  <p class="text-[11px] font-semibold uppercase tracking-wide text-gray-500">Coleta</p>
                  <p class="text-sm font-bold text-gray-900">{{ run.producerName }}</p>
                </div>
              </div>
              <p class="mt-3 flex items-start gap-2 text-sm text-gray-700">
                <font-awesome-icon :icon="faLocationDot" class="mt-0.5 text-brand-600" />
                {{ run.pickup.label }}
              </p>
              <button
                type="button"
                class="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700 hover:underline"
                @click="notice = 'Contato simulado neste protótipo. Nenhuma ligação é feita.'"
              >
                <font-awesome-icon :icon="faPhone" />
                Falar com o produtor
              </button>
            </div>

            <div class="card-surface p-5">
              <div class="flex items-center gap-2">
                <span class="grid h-9 w-9 place-items-center rounded-full bg-tomato-50 text-tomato-700">
                  <font-awesome-icon :icon="faUser" />
                </span>
                <div>
                  <p class="text-[11px] font-semibold uppercase tracking-wide text-gray-500">Entrega</p>
                  <p class="text-sm font-bold text-gray-900">{{ run.order.customer.name }}</p>
                </div>
              </div>
              <p class="mt-3 flex items-start gap-2 text-sm text-gray-700">
                <font-awesome-icon :icon="faLocationDot" class="mt-0.5 text-tomato-500" />
                {{ run.dropoff.label }}
              </p>
              <button
                type="button"
                class="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700 hover:underline"
                @click="notice = 'Contato simulado neste protótipo. Nenhuma ligação é feita.'"
              >
                <font-awesome-icon :icon="faPhone" />
                Falar com o comprador
              </button>
            </div>
          </section>

          <section class="card-surface p-5">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 class="text-lg font-bold text-gray-900">Itens para entregar</h2>
                <p class="text-xs text-gray-500">Confira a lista antes de sair.</p>
              </div>
              <BaseBadge tone="neutral">{{ itemCount }} itens</BaseBadge>
            </div>
            <ul class="mt-4 divide-y divide-gray-100">
              <li
                v-for="item in run.order.items"
                :key="item.productId"
                class="flex gap-3 py-3 first:pt-0 last:pb-0"
              >
                <img :src="item.image" :alt="item.name" class="h-12 w-12 rounded-lg object-cover" />
                <div class="min-w-0 flex-1">
                  <p class="text-sm font-medium text-gray-900">{{ item.name }}</p>
                  <p class="text-xs text-gray-500">{{ item.producerName }} · {{ brl(item.price) }}</p>
                </div>
                <p class="text-sm font-semibold text-gray-900">{{ item.qty }}×</p>
              </li>
            </ul>
          </section>

          <section class="card-surface p-5">
            <h2 class="text-lg font-bold text-gray-900">Andamento</h2>
            <p class="text-xs text-gray-500">As etapas refletem o status real do pedido nesta demonstração.</p>
            <div class="mt-5">
              <OrderTimeline :order="run.order" />
            </div>
          </section>
        </div>

        <aside class="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div class="card-surface p-5">
            <h2 class="text-sm font-bold text-gray-900">Código de entrega</h2>
            <p class="mt-1 text-xs text-gray-500">Peça ao comprador na hora de entregar.</p>
            <p class="mt-3 rounded-card bg-brand-50 px-4 py-3 text-center text-2xl font-extrabold tracking-[0.35em] text-brand-900">
              {{ deliveryCode }}
            </p>
            <p class="mt-2 text-center text-[11px] text-gray-500">Código simulado para este pedido.</p>
          </div>

          <div class="card-surface p-5">
            <h2 class="text-sm font-bold text-gray-900">Resumo do repasse</h2>
            <dl class="mt-3 space-y-2 text-sm">
              <div class="flex justify-between">
                <dt class="text-gray-600">Taxa base</dt>
                <dd class="font-medium">{{ brl(8.9) }}</dd>
              </div>
              <div class="flex justify-between">
                <dt class="text-gray-600">Distância ({{ decimal(run.distanceKm) }} km)</dt>
                <dd class="font-medium">{{ brl(Number((run.distanceKm * 0.35).toFixed(2))) }}</dd>
              </div>
              <div class="flex justify-between">
                <dt class="text-gray-600">Ajuda de custo</dt>
                <dd class="font-medium">{{ brl(Number(((run.order.deliveryFee || 0) * 0.5).toFixed(2))) }}</dd>
              </div>
              <div class="flex justify-between border-t border-gray-100 pt-2 text-base">
                <dt class="font-semibold">Total</dt>
                <dd class="font-extrabold text-gray-900">{{ brl(run.payout) }}</dd>
              </div>
            </dl>
            <p class="mt-3 text-[11px] leading-relaxed text-gray-500">
              Valores simulados. O repasse real seria depositado após a confirmação da entrega.
            </p>
          </div>

          <div class="card-surface p-5">
            <h2 class="text-sm font-bold text-gray-900">Janela de entrega</h2>
            <p class="mt-2 flex items-center gap-2 text-sm text-gray-700">
              <font-awesome-icon :icon="faClock" class="text-brand-600" />
              {{ run.order.windowLabel }}
            </p>
            <p class="mt-1 flex items-center gap-2 text-sm text-gray-700">
              <font-awesome-icon :icon="faBagShopping" class="text-brand-600" />
              {{ run.order.payment === 'pix' ? 'Pix (simulado)' : 'Cartão (simulado)' }}
            </p>
          </div>
        </aside>
      </div>
    </template>
  </div>
</template>
