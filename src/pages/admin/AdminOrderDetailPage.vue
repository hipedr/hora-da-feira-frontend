<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import {
  faArrowLeft,
  faBagShopping,
  faCircleCheck,
  faCircleExclamation,
  faClipboardList,
  faCreditCard,
  faLocationDot,
  faMoneyBillWave,
  faPrint,
  faStore,
  faTruckFast,
  faUser,
} from '@fortawesome/free-solid-svg-icons'
import { useAdminStore } from '@/stores/admin'
import { brl } from '@/services/format'
import { formatOrderDate, statusLabels, statusTones } from '@/services/orders'
import BaseBadge from '@/components/ui/BaseBadge.vue'
import OrderTimeline from '@/components/orders/OrderTimeline.vue'

const route = useRoute()
const store = useAdminStore()

const order = computed(() => store.ordersById(String(route.params.id)))

const dispute = computed(() =>
  order.value ? store.disputes.find((entry) => entry.orderId === order.value!.id) : undefined,
)

const notice = ref('')

function resolveDispute() {
  if (!dispute.value) return
  store.resolveDispute(dispute.value.id)
  notice.value = 'Disputa marcada como resolvida.'
  window.setTimeout(() => (notice.value = ''), 4000)
}

function print() {
  window.print()
}
</script>

<template>
  <div class="space-y-5">
    <RouterLink
      to="/admin/pedidos"
      class="inline-flex items-center gap-2 text-sm font-semibold text-brand-800 hover:underline"
    >
      <font-awesome-icon :icon="faArrowLeft" />
      Voltar para pedidos
    </RouterLink>

    <div
      v-if="notice"
      class="rounded-card border border-brand-200 bg-brand-50 px-4 py-3 text-sm font-medium text-brand-800"
      aria-live="polite"
    >
      {{ notice }}
    </div>

    <div v-if="!order" class="rounded-card border border-dashed border-gray-200 bg-white p-10 text-center">
      <span class="mx-auto grid h-12 w-12 place-items-center rounded-full bg-brand-50 text-brand-700">
        <font-awesome-icon :icon="faClipboardList" />
      </span>
      <p class="mt-3 text-sm font-semibold text-gray-900">Pedido não encontrado</p>
      <p class="mt-1 text-xs text-gray-500">Volte para a lista e escolha outro pedido.</p>
      <RouterLink
        to="/admin/pedidos"
        class="mt-4 inline-flex h-10 items-center rounded-full bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700"
      >
        Ver pedidos
      </RouterLink>
    </div>

    <template v-else>
      <div class="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div class="flex flex-wrap items-center gap-2">
            <h2 class="text-xl font-bold text-gray-900">Pedido #{{ order.id }}</h2>
            <BaseBadge :tone="statusTones[order.status]">{{ statusLabels[order.status] }}</BaseBadge>
            <BaseBadge :tone="order.fulfillment === 'pickup' ? 'neutral' : 'brand'">
              <font-awesome-icon :icon="order.fulfillment === 'pickup' ? faStore : faTruckFast" />
              {{ order.fulfillment === 'pickup' ? 'Retirada' : 'Entrega' }}
            </BaseBadge>
          </div>
          <p class="mt-1 text-sm text-gray-600">
            Criado em {{ formatOrderDate(order.createdAt) }} · {{ order.items.length }} itens ·
            {{ order.producerNames.join(', ') }}
          </p>
        </div>
        <button
          type="button"
          class="inline-flex h-10 items-center gap-2 rounded-full border border-gray-200 bg-white px-4 text-sm font-semibold text-gray-700 hover:border-brand-300"
          @click="print"
        >
          <font-awesome-icon :icon="faPrint" />
          Imprimir
        </button>
      </div>

      <div v-if="dispute" class="rounded-card border border-tomato-200 bg-tomato-50 p-4">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div class="flex items-start gap-2">
            <font-awesome-icon :icon="faCircleExclamation" class="mt-0.5 text-tomato-600" />
            <div>
              <p class="text-sm font-bold text-tomato-800">Disputa {{ dispute.status === 'open' ? 'aberta' : 'resolvida' }}</p>
              <p class="text-xs text-tomato-700">{{ dispute.reason }} · {{ brl(dispute.amount) }}</p>
            </div>
          </div>
          <button
            v-if="dispute.status === 'open'"
            type="button"
            class="inline-flex h-8 items-center gap-1.5 rounded-full bg-white px-3 text-xs font-semibold text-tomato-700 ring-1 ring-inset ring-tomato-200 hover:bg-tomato-100"
            @click="resolveDispute"
          >
            <font-awesome-icon :icon="faCircleCheck" class="text-[9px]" />
            Marcar como resolvida
          </button>
          <BaseBadge v-else tone="success">Resolvida</BaseBadge>
        </div>
      </div>

      <div class="grid gap-5 lg:grid-cols-[1fr_340px]">
        <div class="space-y-5">
          <section class="card-surface p-5">
            <h3 class="font-bold text-gray-900">Itens do pedido</h3>
            <ul class="mt-3 divide-y divide-gray-50">
              <li v-for="item in order.items" :key="item.productId" class="flex items-center gap-3 py-3">
                <img :src="item.image" :alt="item.name" class="h-12 w-12 rounded-lg object-cover" />
                <div class="min-w-0 flex-1">
                  <p class="truncate text-sm font-semibold text-gray-900">{{ item.name }}</p>
                  <p class="text-xs text-gray-500">
                    {{ item.qty }} × {{ brl(item.price) }} · {{ item.producerName }}
                  </p>
                </div>
                <p class="text-sm font-semibold text-gray-900">{{ brl(item.price * item.qty) }}</p>
              </li>
            </ul>

            <dl class="mt-3 space-y-1.5 border-t border-gray-100 pt-3 text-sm">
              <div class="flex justify-between">
                <dt class="text-gray-600">Subtotal</dt>
                <dd class="text-gray-900">{{ brl(order.subtotal) }}</dd>
              </div>
              <div class="flex justify-between">
                <dt class="text-gray-600">Entrega</dt>
                <dd class="text-gray-900">
                  {{ order.deliveryFee ? brl(order.deliveryFee) : 'Grátis / retirada' }}
                </dd>
              </div>
              <div class="flex justify-between border-t border-gray-100 pt-1.5 text-base font-bold">
                <dt class="text-gray-900">Total</dt>
                <dd class="text-gray-900">{{ brl(order.total) }}</dd>
              </div>
              <div class="flex justify-between text-xs text-gray-500">
                <dt>Comissão da plataforma</dt>
                <dd>{{ brl(order.total * (store.settings.commission / 100)) }}</dd>
              </div>
              <div class="flex justify-between text-xs text-gray-500">
                <dt>Repasse ao produtor</dt>
                <dd>{{ brl(order.total * (1 - store.settings.commission / 100)) }}</dd>
              </div>
            </dl>
          </section>

          <section class="card-surface p-5">
            <h3 class="font-bold text-gray-900">Linha do tempo</h3>
            <div class="mt-4">
              <OrderTimeline :order="order" />
            </div>
          </section>
        </div>

        <aside class="space-y-4">
          <section class="card-surface p-5">
            <div class="flex items-center gap-2">
              <span class="grid h-8 w-8 place-items-center rounded-full bg-brand-50 text-brand-700">
                <font-awesome-icon :icon="faUser" />
              </span>
              <h3 class="text-sm font-bold text-gray-900">Cliente</h3>
            </div>
            <dl class="mt-3 space-y-1.5 text-sm">
              <div>
                <dt class="text-[11px] uppercase tracking-wide text-gray-500">Nome</dt>
                <dd class="text-gray-900">{{ order.customer.name }}</dd>
              </div>
              <div>
                <dt class="text-[11px] uppercase tracking-wide text-gray-500">E-mail</dt>
                <dd class="break-all text-gray-900">{{ order.customer.email }}</dd>
              </div>
              <div>
                <dt class="text-[11px] uppercase tracking-wide text-gray-500">Telefone</dt>
                <dd class="text-gray-900">{{ order.customer.phone }}</dd>
              </div>
            </dl>
          </section>

          <section class="card-surface p-5">
            <div class="flex items-center gap-2">
              <span class="grid h-8 w-8 place-items-center rounded-full bg-brand-50 text-brand-700">
                <font-awesome-icon :icon="order.fulfillment === 'pickup' ? faStore : faLocationDot" />
              </span>
              <h3 class="text-sm font-bold text-gray-900">
                {{ order.fulfillment === 'pickup' ? 'Retirada' : 'Endereço de entrega' }}
              </h3>
            </div>
            <div v-if="order.address" class="mt-2 text-sm leading-relaxed text-gray-700">
              <p>{{ order.address.street }}, {{ order.address.number }}</p>
              <p v-if="order.address.complement">{{ order.address.complement }}</p>
              <p>{{ order.address.city }} — {{ order.address.state }}</p>
              <p class="text-xs text-gray-500">CEP {{ order.address.cep }}</p>
            </div>
            <p v-else class="mt-2 text-sm text-gray-700">
              Retirada combinada com {{ order.producerNames.join(', ') }} na fazenda.
            </p>
            <p class="mt-3 rounded-lg bg-gray-50 px-3 py-2 text-xs text-gray-600">
              Janela: {{ order.windowLabel }}
            </p>
          </section>

          <section class="card-surface p-5">
            <div class="flex items-center gap-2">
              <span class="grid h-8 w-8 place-items-center rounded-full bg-brand-50 text-brand-700">
                <font-awesome-icon :icon="order.payment === 'pix' ? faMoneyBillWave : faCreditCard" />
              </span>
              <h3 class="text-sm font-bold text-gray-900">Pagamento</h3>
            </div>
            <p class="mt-2 text-sm text-gray-700">
              {{ order.payment === 'pix' ? 'Pix à vista' : 'Cartão de crédito' }}
            </p>
            <p class="text-xs text-gray-500">
              {{ order.status === 'cancelled' ? 'Valor estornado' : 'Captura simulada na confirmação' }}
            </p>
            <div class="mt-3 flex items-center gap-2">
              <BaseBadge :tone="order.status === 'cancelled' ? 'tomato' : 'success'">
                <font-awesome-icon :icon="order.status === 'cancelled' ? faCircleExclamation : faBagShopping" />
                {{ order.status === 'cancelled' ? 'Estornado' : 'Aprovado' }}
              </BaseBadge>
            </div>
          </section>

          <section class="card-surface p-5">
            <h3 class="text-sm font-bold text-gray-900">Produtores</h3>
            <ul class="mt-2 space-y-2">
              <li v-for="name in order.producerNames" :key="name" class="flex items-center gap-2 text-sm text-gray-700">
                <font-awesome-icon :icon="faStore" class="text-[10px] text-brand-600" />
                {{ name }}
              </li>
            </ul>
          </section>
        </aside>
      </div>
    </template>
  </div>
</template>
