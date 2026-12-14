<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import {
  faArrowLeft,
  faArrowRight,
  faBoxOpen,
  faCircleXmark,
  faEnvelope,
  faLocationDot,
  faPrint,
  faStore,
  faTruckFast,
  faUser,
} from '@fortawesome/free-solid-svg-icons'
import type { Order } from '@/types'
import { useProducerStore } from '@/stores/producer'
import { brl } from '@/services/format'
import { formatOrderDate, nextStatus, statusLabels, statusTones } from '@/services/orders'
import BaseBadge from '@/components/ui/BaseBadge.vue'
import OrderTimeline from '@/components/orders/OrderTimeline.vue'

const route = useRoute()
const store = useProducerStore()

const order = computed(() => store.ordersById(String(route.params.id)))
const notice = ref('')
const canceling = ref(false)

function actionLabel(entry: Order) {
  if (entry.status === 'confirmed') return 'Aceitar pedido'
  if (entry.status === 'preparing') {
    return entry.fulfillment === 'pickup' ? 'Marcar como pronto' : 'Saiu para entrega'
  }
  if (entry.status === 'dispatched') return 'Confirmar entrega'
  if (entry.status === 'ready') return 'Confirmar retirada'
  return 'Avançar etapa'
}

function advance() {
  if (!order.value) return
  const next = store.advanceOrder(order.value.id)
  if (next) {
    notice.value = `Status atualizado para “${statusLabels[next]}”.`
    window.setTimeout(() => (notice.value = ''), 4000)
  }
}

function cancel() {
  if (!order.value) return
  store.cancelOrder(order.value.id)
  canceling.value = false
  notice.value = 'Pedido cancelado. O comprador foi avisado na demonstração.'
  window.setTimeout(() => (notice.value = ''), 4000)
}

function printLabel() {
  window.print()
}

const itemCount = computed(() =>
  order.value ? order.value.items.reduce((sum, item) => sum + item.qty, 0) : 0,
)

const isClosed = computed(
  () => order.value?.status === 'delivered' || order.value?.status === 'picked_up',
)
</script>

<template>
  <div class="space-y-5">
    <RouterLink
      to="/produtor/pedidos"
      class="inline-flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-brand-700"
    >
      <font-awesome-icon :icon="faArrowLeft" class="text-xs" />
      Voltar para pedidos
    </RouterLink>

    <div v-if="!order" class="rounded-card border border-dashed border-gray-200 bg-white px-6 py-14 text-center">
      <span class="mx-auto grid h-14 w-14 place-items-center rounded-full bg-brand-50 text-xl text-brand-700">
        <font-awesome-icon :icon="faBoxOpen" />
      </span>
      <p class="mt-4 font-semibold text-gray-900">Pedido não encontrado</p>
      <p class="mx-auto mt-1 max-w-sm text-sm text-gray-600">
        Este pedido não pertence à sua propriedade ou já foi removido da demonstração.
      </p>
      <RouterLink
        to="/produtor/pedidos"
        class="mt-4 inline-flex h-10 items-center rounded-full bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700"
      >
        Ver todos os pedidos
      </RouterLink>
    </div>

    <template v-else>
      <div
        v-if="notice"
        class="rounded-card border border-brand-200 bg-brand-50 px-4 py-3 text-sm font-medium text-brand-800"
      >
        {{ notice }}
      </div>

      <div class="card-surface p-5">
        <div class="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div class="flex flex-wrap items-center gap-2">
              <h2 class="text-xl font-bold text-gray-900">Pedido #{{ order.id }}</h2>
              <BaseBadge :tone="statusTones[order.status]">{{ statusLabels[order.status] }}</BaseBadge>
              <BaseBadge tone="neutral">
                <font-awesome-icon :icon="order.fulfillment === 'pickup' ? faStore : faTruckFast" />
                {{ order.fulfillment === 'pickup' ? 'Retirada' : 'Entrega' }}
              </BaseBadge>
            </div>
            <p class="mt-1 text-sm text-gray-600">
              {{ formatOrderDate(order.createdAt) }} · {{ itemCount }} itens · {{ order.windowLabel }}
            </p>
          </div>
          <p class="text-2xl font-extrabold text-gray-900">{{ brl(order.total) }}</p>
        </div>

        <div class="mt-4 flex flex-wrap items-center gap-2 border-t border-gray-100 pt-4">
          <button
            v-if="nextStatus(order)"
            type="button"
            class="inline-flex h-10 items-center gap-2 rounded-full bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700"
            @click="advance"
          >
            {{ actionLabel(order) }}
            <font-awesome-icon :icon="faArrowRight" class="text-xs" />
          </button>
          <BaseBadge v-else-if="isClosed" tone="success">Pedido concluído</BaseBadge>

          <button
            v-if="order.status !== 'cancelled'"
            type="button"
            class="inline-flex h-10 items-center gap-2 rounded-full border border-gray-200 px-4 text-sm font-semibold text-gray-700 hover:border-brand-300"
            @click="printLabel"
          >
            <font-awesome-icon :icon="faPrint" />
            Imprimir etiqueta
          </button>

          <template v-if="!isClosed && order.status !== 'cancelled'">
            <button
              v-if="!canceling"
              type="button"
              class="inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-semibold text-tomato-700 hover:bg-tomato-50"
              @click="canceling = true"
            >
              <font-awesome-icon :icon="faCircleXmark" />
              Cancelar pedido
            </button>
            <span v-else class="flex items-center gap-2 rounded-full bg-tomato-50 px-3 py-1.5 text-xs text-tomato-800">
              Cancelar este pedido?
              <button type="button" class="font-bold underline" @click="cancel">Sim, cancelar</button>
              <button type="button" class="underline" @click="canceling = false">Voltar</button>
            </span>
          </template>
        </div>
      </div>

      <div class="grid gap-5 xl:grid-cols-[1fr_360px]">
        <div class="space-y-5">
          <section class="card-surface p-5">
            <h3 class="font-bold text-gray-900">Itens do pedido</h3>
            <ul class="mt-4 divide-y divide-gray-100">
              <li v-for="item in order.items" :key="item.productId" class="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                <img :src="item.image" :alt="item.name" class="h-12 w-12 rounded-lg object-cover" />
                <div class="min-w-0 flex-1">
                  <p class="truncate text-sm font-semibold text-gray-900">{{ item.name }}</p>
                  <p class="text-xs text-gray-500">{{ item.qty }} × {{ brl(item.price) }} / {{ item.unit }}</p>
                </div>
                <p class="text-sm font-bold text-gray-900">{{ brl(item.price * item.qty) }}</p>
              </li>
            </ul>

            <dl class="mt-4 space-y-1.5 border-t border-gray-100 pt-4 text-sm">
              <div class="flex justify-between text-gray-600">
                <dt>Subtotal</dt>
                <dd>{{ brl(order.subtotal) }}</dd>
              </div>
              <div class="flex justify-between text-gray-600">
                <dt>Entrega</dt>
                <dd>{{ order.deliveryFee ? brl(order.deliveryFee) : 'Grátis' }}</dd>
              </div>
              <div class="flex justify-between border-t border-gray-100 pt-2 text-base font-extrabold text-gray-900">
                <dt>Total</dt>
                <dd>{{ brl(order.total) }}</dd>
              </div>
              <p class="pt-1 text-[11px] text-gray-500">
                Pagamento simulado via {{ order.payment === 'pix' ? 'Pix' : 'cartão de crédito' }}.
              </p>
            </dl>
          </section>

          <section v-if="order.status !== 'cancelled'" class="card-surface p-5">
            <h3 class="font-bold text-gray-900">Andamento</h3>
            <p class="mb-4 text-xs text-gray-500">Atualizado neste navegador. O comprador vê a mesma linha do tempo.</p>
            <OrderTimeline :order="order" />
          </section>
          <section v-else class="rounded-card border border-tomato-200 bg-tomato-50 p-5">
            <h3 class="font-bold text-tomato-900">Pedido cancelado</h3>
            <p class="mt-1 text-sm text-tomato-800">
              Este pedido não segue mais para preparo. O histórico permanece registrado.
            </p>
          </section>
        </div>

        <div class="space-y-5">
          <section class="card-surface p-5">
            <h3 class="flex items-center gap-2 font-bold text-gray-900">
              <font-awesome-icon :icon="faUser" class="text-brand-600" />
              Comprador
            </h3>
            <p class="mt-3 text-sm font-semibold text-gray-900">{{ order.customer.name }}</p>
            <a :href="`mailto:${order.customer.email}`" class="mt-1 flex items-center gap-1.5 text-xs text-gray-600 hover:text-brand-700">
              <font-awesome-icon :icon="faEnvelope" />
              {{ order.customer.email }}
            </a>
            <p class="mt-1 text-xs text-gray-600">{{ order.customer.phone }}</p>
          </section>

          <section class="card-surface p-5">
            <h3 class="flex items-center gap-2 font-bold text-gray-900">
              <font-awesome-icon :icon="order.fulfillment === 'pickup' ? faStore : faLocationDot" class="text-brand-600" />
              {{ order.fulfillment === 'pickup' ? 'Retirada' : 'Entrega' }}
            </h3>
            <template v-if="order.address">
              <p class="mt-3 text-sm leading-relaxed text-gray-700">
                {{ order.address.street }}, {{ order.address.number }}<br />
                <span v-if="order.address.complement">{{ order.address.complement }}<br /></span>
                {{ order.address.city }} — {{ order.address.state }}<br />
                CEP {{ order.address.cep }}
              </p>
            </template>
            <p v-else class="mt-3 text-sm leading-relaxed text-gray-700">
              O comprador retira na propriedade.<br />
              {{ store.producer?.name }} · {{ store.producer?.city }}, {{ store.producer?.state }}
            </p>
            <p class="mt-3 rounded-lg bg-gray-50 px-3 py-2 text-xs text-gray-600">
              Janela combinada: {{ order.windowLabel }}
            </p>
          </section>

          <section v-if="order.status !== 'cancelled'" class="rounded-card border border-brand-100 bg-brand-50/60 p-5">
            <h3 class="font-bold text-brand-900">Etiqueta de envio</h3>
            <div class="mt-3 rounded-lg border border-dashed border-brand-300 bg-white p-3 text-xs leading-relaxed text-gray-700">
              <p class="text-sm font-extrabold text-gray-900">#{{ order.id }}</p>
              <p class="mt-1">{{ order.customer.name }}</p>
              <p v-if="order.address">{{ order.address.street }}, {{ order.address.number }} — {{ order.address.city }}/{{ order.address.state }}</p>
              <p v-else>Retirada na propriedade</p>
              <p class="mt-1 font-semibold">{{ itemCount }} itens · {{ order.windowLabel }}</p>
            </div>
            <button
              type="button"
              class="mt-3 inline-flex h-9 w-full items-center justify-center gap-2 rounded-full border border-brand-300 bg-white px-3 text-xs font-semibold text-brand-800 hover:border-brand-500"
              @click="printLabel"
            >
              <font-awesome-icon :icon="faPrint" />
              Imprimir etiqueta
            </button>
          </section>
        </div>
      </div>
    </template>
  </div>
</template>
