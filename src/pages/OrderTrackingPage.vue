<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import {
  faArrowLeft,
  faBagShopping,
  faCircleExclamation,
  faLocationDot,
  faPhone,
  faReceipt,
  faRotateRight,
  faStore,
  faTruckFast,
} from '@fortawesome/free-solid-svg-icons'
import { useOrdersStore } from '@/stores/orders'
import { useCatalogStore } from '@/stores/catalog'
import { buyerPoint, interpolate, producerPoint } from '@/mocks/geo'
import { brl } from '@/services/format'
import {
  formatOrderDate,
  isFinalStatus,
  nextStatus,
  statusLabels,
  statusTones,
} from '@/services/orders'
import BaseBadge from '@/components/ui/BaseBadge.vue'
import DeliveryMap from '@/components/tracking/DeliveryMap.vue'
import OrderTimeline from '@/components/orders/OrderTimeline.vue'

const route = useRoute()
const orders = useOrdersStore()
const catalog = useCatalogStore()

const order = computed(() => orders.byId(String(route.params.id)))
const next = computed(() => (order.value ? nextStatus(order.value) : null))
const final = computed(() => (order.value ? isFinalStatus(order.value.status) : false))
const paymentLabel = computed(() =>
  order.value?.payment === 'pix' ? 'Pix (simulado)' : 'Cartão de crédito (simulado)',
)
const pickupProducer = computed(() =>
  order.value?.pickupProducerId ? catalog.producerById(order.value.pickupProducerId) : undefined,
)

const origin = computed(() => producerPoint(order.value?.producerIds[0] ?? null))
const destination = computed(() => {
  if (!order.value || order.value.fulfillment !== 'delivery') return undefined
  const address = order.value.address
  if (!address) return buyerPoint
  return { ...buyerPoint, label: `${address.street}, ${address.number} — ${address.city}` }
})

const progress = ref(0.12)
const courier = computed(() =>
  order.value?.status === 'dispatched'
    ? interpolate(origin.value, buyerPoint, progress.value)
    : undefined,
)

const confirmingCancel = ref(false)
const contactNote = ref(false)
let timer: number | undefined

function progressFromEvents() {
  if (!order.value) return 0.1
  const event = [...order.value.events].reverse().find((item) => item.status === 'dispatched')
  if (!event) return 0.1
  const elapsed = Date.now() - new Date(event.at).getTime()
  return Math.min(0.85, 0.1 + elapsed / (30 * 60 * 1000))
}

function advance() {
  if (order.value) orders.advance(order.value.id)
}

function cancelOrder() {
  if (!order.value) return
  orders.cancel(order.value.id)
  confirmingCancel.value = false
}

watch(
  () => order.value?.status,
  (status) => {
    if (status === 'dispatched') progress.value = progressFromEvents()
  },
)

onMounted(() => {
  progress.value = progressFromEvents()
  timer = window.setInterval(() => {
    if (order.value?.status === 'dispatched') {
      progress.value = Math.min(0.94, progress.value + 0.015)
    }
  }, 3000)
})

onBeforeUnmount(() => {
  if (timer) window.clearInterval(timer)
})
</script>

<template>
  <div class="container-page py-8 lg:py-10">
    <nav class="text-xs text-gray-500" aria-label="Trilha de navegação">
      <RouterLink to="/" class="hover:text-brand-700">Início</RouterLink>
      <span class="mx-1.5">/</span>
      <RouterLink :to="{ name: 'conta', query: { aba: 'pedidos' } }" class="hover:text-brand-700">
        Meus pedidos
      </RouterLink>
      <span class="mx-1.5">/</span>
      <span class="text-gray-700">Acompanhamento</span>
    </nav>

    <template v-if="order">
      <div class="mt-3 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p class="text-xs font-semibold uppercase tracking-wide text-brand-700">
            {{ formatOrderDate(order.createdAt) }}
          </p>
          <h1 class="mt-1 text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
            Pedido #{{ order.id }}
          </h1>
        </div>
        <div class="flex items-center gap-2">
          <BaseBadge :tone="statusTones[order.status]">{{ statusLabels[order.status] }}</BaseBadge>
          <RouterLink
            :to="{ name: 'conta', query: { aba: 'pedidos' } }"
            class="inline-flex h-9 items-center gap-2 rounded-full border border-gray-200 px-3 text-xs font-semibold text-gray-700 hover:border-brand-300"
          >
            <font-awesome-icon :icon="faArrowLeft" />
            Meus pedidos
          </RouterLink>
        </div>
      </div>

      <div
        v-if="order.status === 'cancelled'"
        class="mt-5 flex items-start gap-3 rounded-card border border-tomato-200 bg-tomato-50 px-4 py-3 text-sm text-tomato-800"
      >
        <font-awesome-icon :icon="faCircleExclamation" class="mt-0.5" />
        <p>Este pedido foi cancelado. Nenhuma cobrança foi feita neste protótipo.</p>
      </div>

      <div
        v-else-if="final"
        class="mt-5 flex items-start gap-3 rounded-card border border-brand-200 bg-brand-50 px-4 py-3 text-sm text-brand-900"
      >
        <font-awesome-icon :icon="faBagShopping" class="mt-0.5 text-brand-700" />
        <p>
          {{ order.fulfillment === 'pickup' ? 'Pedido retirado na fazenda.' : 'Pedido entregue.' }}
          Obrigado por apoiar produtores locais!
        </p>
      </div>

      <div class="mt-6 grid gap-6 lg:grid-cols-[1fr_380px]">
        <div class="space-y-6">
          <!-- Mapa -->
          <section class="card-surface overflow-hidden">
            <div class="flex flex-wrap items-center justify-between gap-2 px-5 pb-1 pt-5">
              <div>
                <h2 class="text-lg font-bold text-gray-900">
                  {{ order.fulfillment === 'pickup' ? 'Local de retirada' : 'No mapa' }}
                </h2>
                <p class="text-xs text-gray-500">
                  {{ order.fulfillment === 'pickup' ? 'Fazenda do produtor' : 'Trajeto do produtor até você' }}
                </p>
              </div>
              <BaseBadge v-if="order.status === 'dispatched'" tone="tomato">
                <span class="h-1.5 w-1.5 animate-pulse rounded-full bg-tomato-600" />
                Ao vivo (simulado)
              </BaseBadge>
              <BaseBadge v-else tone="neutral">{{ origin.label }}</BaseBadge>
            </div>
            <div class="mt-3 px-5 pb-5">
              <DeliveryMap
                :origin="origin"
                :destination="destination"
                :courier="courier"
                height="320px"
              />
              <p class="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-gray-500">
                <span class="inline-flex items-center gap-1.5">
                  <span class="h-2.5 w-2.5 rounded-full bg-brand-700" />
                  {{ order.fulfillment === 'pickup' ? 'Produtor' : 'Origem' }}
                </span>
                <span v-if="destination" class="inline-flex items-center gap-1.5">
                  <span class="h-2.5 w-2.5 rounded-full bg-tomato-500" />
                  Seu endereço
                </span>
                <span v-if="courier" class="inline-flex items-center gap-1.5">
                  <span class="h-2.5 w-2.5 rounded-full bg-brand-500" />
                  Entregador
                </span>
              </p>
            </div>
          </section>

          <!-- Linha do tempo -->
          <section class="card-surface p-5">
            <h2 class="text-lg font-bold text-gray-900">Andamento</h2>
            <p class="text-xs text-gray-500">Atualizações registradas neste navegador.</p>

            <div
              v-if="order.status === 'cancelled'"
              class="mt-4 rounded-card border border-gray-100 bg-gray-50 p-4 text-sm text-gray-600"
            >
              Este pedido foi cancelado. Se o pagamento já tiver sido feito, o estorno é simulado
              e apareceria em até 5 dias úteis.
            </div>
            <div v-else class="mt-5">
              <OrderTimeline :order="order" />
            </div>
          </section>

          <!-- Itens -->
          <section class="card-surface p-5">
            <h2 class="text-lg font-bold text-gray-900">Itens do pedido</h2>
            <ul class="mt-4 divide-y divide-gray-100">
              <li v-for="item in order.items" :key="item.productId" class="flex gap-3 py-3 first:pt-0 last:pb-0">
                <img :src="item.image" :alt="item.name" class="h-14 w-14 rounded-lg object-cover" />
                <div class="min-w-0 flex-1">
                  <p class="text-sm font-medium text-gray-900">{{ item.name }}</p>
                  <p class="text-xs text-gray-500">{{ item.producerName }} · {{ item.qty }} × {{ brl(item.price) }}</p>
                </div>
                <p class="text-sm font-semibold text-gray-900">{{ brl(item.price * item.qty) }}</p>
              </li>
            </ul>
          </section>
        </div>

        <!-- Resumo -->
        <aside class="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div class="card-surface p-5">
            <h2 class="text-sm font-bold text-gray-900">Resumo</h2>
            <dl class="mt-3 space-y-2 text-sm">
              <div class="flex justify-between">
                <dt class="text-gray-600">Subtotal</dt>
                <dd class="font-medium">{{ brl(order.subtotal) }}</dd>
              </div>
              <div class="flex justify-between">
                <dt class="text-gray-600">Entrega</dt>
                <dd class="font-medium">{{ order.deliveryFee === 0 ? 'Grátis' : brl(order.deliveryFee) }}</dd>
              </div>
              <div class="flex justify-between border-t border-gray-100 pt-2 text-base">
                <dt class="font-semibold">Total</dt>
                <dd class="font-extrabold text-gray-900">{{ brl(order.total) }}</dd>
              </div>
            </dl>

            <div class="mt-4 space-y-3 border-t border-gray-100 pt-4 text-sm">
              <div class="flex items-start gap-2">
                <font-awesome-icon :icon="faReceipt" class="mt-0.5 text-brand-600" />
                <div>
                  <p class="font-medium text-gray-900">{{ paymentLabel }}</p>
                  <p class="text-xs text-gray-500">Pagamento aprovado</p>
                </div>
              </div>
              <div class="flex items-start gap-2">
                <font-awesome-icon :icon="order.fulfillment === 'pickup' ? faStore : faTruckFast" class="mt-0.5 text-brand-600" />
                <div>
                  <p class="font-medium text-gray-900">
                    {{ order.fulfillment === 'pickup' ? 'Retirada na fazenda' : 'Entrega em casa' }}
                  </p>
                  <p class="text-xs text-gray-500">{{ order.windowLabel }}</p>
                </div>
              </div>
              <div class="flex items-start gap-2">
                <font-awesome-icon :icon="faLocationDot" class="mt-0.5 text-brand-600" />
                <div>
                  <p class="font-medium text-gray-900">
                    {{ order.fulfillment === 'pickup' ? pickupProducer?.name : order.address?.street }}
                  </p>
                  <p class="text-xs leading-relaxed text-gray-500">
                    <template v-if="order.address">
                      {{ order.address.number }}
                      <template v-if="order.address.complement"> · {{ order.address.complement }}</template>
                      <br />
                      {{ order.address.city }} — {{ order.address.state }} · CEP {{ order.address.cep }}
                    </template>
                    <template v-else>{{ origin.label }}</template>
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div class="card-surface p-5">
            <h2 class="text-sm font-bold text-gray-900">Produtores</h2>
            <ul class="mt-3 space-y-2">
              <li v-for="name in order.producerNames" :key="name" class="flex items-center justify-between gap-2 text-sm">
                <span class="text-gray-700">{{ name }}</span>
                <button
                  type="button"
                  class="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:underline"
                  @click="contactNote = true"
                >
                  <font-awesome-icon :icon="faPhone" />
                  Contatar
                </button>
              </li>
            </ul>
            <p v-if="contactNote" class="mt-3 rounded-lg bg-brand-50 px-3 py-2 text-xs text-brand-800" aria-live="polite">
              Contato simulado neste protótipo. Nenhuma ligação é feita.
            </p>
          </div>

          <div v-if="!final && order.status !== 'cancelled'" class="rounded-card border border-dashed border-brand-300 bg-brand-50/50 p-5">
            <p class="text-xs font-semibold uppercase tracking-wide text-brand-700">Demonstração</p>
            <p class="mt-1 text-xs leading-relaxed text-gray-600">
              Avance o pedido manualmente para ver a mudança de status e o entregador no mapa.
            </p>
            <button
              v-if="next"
              type="button"
              class="mt-3 inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700"
              @click="advance"
            >
              <font-awesome-icon :icon="faRotateRight" />
              Avançar para “{{ statusLabels[next] }}”
            </button>

            <div v-if="!confirmingCancel" class="mt-2 text-center">
              <button
                type="button"
                class="text-xs font-medium text-gray-500 hover:text-tomato-600 hover:underline"
                @click="confirmingCancel = true"
              >
                Cancelar pedido
              </button>
            </div>
            <div v-else class="mt-2 flex gap-2">
              <button
                type="button"
                class="h-9 flex-1 rounded-full bg-tomato-600 px-3 text-xs font-semibold text-white hover:bg-tomato-700"
                @click="cancelOrder"
              >
                Confirmar cancelamento
              </button>
              <button
                type="button"
                class="h-9 flex-1 rounded-full border border-gray-200 px-3 text-xs font-semibold text-gray-700"
                @click="confirmingCancel = false"
              >
                Voltar
              </button>
            </div>
          </div>
        </aside>
      </div>
    </template>

    <div v-else class="mx-auto mt-10 max-w-lg rounded-card border border-dashed border-gray-200 bg-white p-10 text-center">
      <span class="mx-auto grid h-14 w-14 place-items-center rounded-full bg-gray-100 text-xl text-gray-400">
        <font-awesome-icon :icon="faReceipt" />
      </span>
      <h1 class="mt-4 text-xl font-bold text-gray-900">Pedido não encontrado</h1>
      <p class="mt-1 text-sm text-gray-600">
        Confira o link ou volte para a lista de pedidos da sua conta.
      </p>
      <RouterLink
        :to="{ name: 'conta', query: { aba: 'pedidos' } }"
        class="mt-5 inline-flex h-11 items-center rounded-full bg-brand-600 px-5 text-sm font-semibold text-white hover:bg-brand-700"
      >
        Ver meus pedidos
      </RouterLink>
    </div>
  </div>
</template>
