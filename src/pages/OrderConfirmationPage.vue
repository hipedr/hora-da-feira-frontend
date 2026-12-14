<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import {
  faArrowRight,
  faCircleCheck,
  faLocationDot,
  faReceipt,
  faStore,
  faTruckFast,
} from '@fortawesome/free-solid-svg-icons'
import { useOrdersStore } from '@/stores/orders'
import { brl } from '@/services/format'
import { formatOrderDate, formatNextDelivery } from '@/services/orders'
import BaseBadge from '@/components/ui/BaseBadge.vue'
import OrderTimeline from '@/components/orders/OrderTimeline.vue'

const route = useRoute()
const orders = useOrdersStore()
const order = computed(() => orders.byId(String(route.params.id)))

const paymentLabel = computed(() =>
  order.value?.payment === 'pix' ? 'Pix (simulado)' : 'Cartão de crédito (simulado)',
)
</script>

<template>
  <div class="container-page py-10 lg:py-14">
    <div v-if="order" class="mx-auto max-w-3xl">
      <div class="rounded-[1.75rem] border border-brand-100 bg-white p-6 text-center shadow-soft sm:p-10">
        <span class="mx-auto grid h-16 w-16 place-items-center rounded-full bg-brand-600 text-2xl text-white">
          <font-awesome-icon :icon="faCircleCheck" />
        </span>
        <h1 class="mt-4 text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
          Pedido confirmado!
        </h1>
        <p class="mt-1 text-sm text-gray-600">
          Tudo certo, {{ order.customer.name.split(' ')[0] }}. Seu pedido
          <strong class="text-gray-900">#{{ order.id }}</strong> foi registrado em
          {{ formatOrderDate(order.createdAt) }}.
        </p>

        <div class="mt-6 grid gap-3 text-left sm:grid-cols-2">
          <div class="rounded-card border border-brand-100 bg-brand-50/60 p-4">
            <p class="text-[11px] font-semibold uppercase tracking-wide text-brand-700">Total</p>
            <p class="mt-1 text-xl font-extrabold text-gray-900">{{ brl(order.total) }}</p>
            <p class="mt-0.5 text-xs text-gray-600">
              {{ order.items.length }} {{ order.items.length === 1 ? 'item' : 'itens' }} ·
              {{ order.producerNames.length }} {{ order.producerNames.length === 1 ? 'produtor' : 'produtores' }}
            </p>
          </div>
          <div class="rounded-card border border-gray-100 p-4">
            <p class="text-[11px] font-semibold uppercase tracking-wide text-gray-500">Pagamento</p>
            <p class="mt-1 text-sm font-semibold text-gray-900">{{ paymentLabel }}</p>
            <BaseBadge tone="brand" class="mt-2">
              <font-awesome-icon :icon="faReceipt" />
              Aprovado
            </BaseBadge>
          </div>
          <div class="rounded-card border border-gray-100 p-4">
            <p class="text-[11px] font-semibold uppercase tracking-wide text-gray-500">
              {{ order.fulfillment === 'pickup' ? 'Retirada' : 'Entrega' }}
            </p>
            <p class="mt-1 flex items-start gap-2 text-sm font-semibold text-gray-900">
              <font-awesome-icon
                :icon="order.fulfillment === 'pickup' ? faStore : faTruckFast"
                class="mt-0.5 text-brand-600"
              />
              {{ order.windowLabel }}
            </p>
            <p class="mt-1 text-xs leading-relaxed text-gray-600">
              {{ order.fulfillment === 'pickup' ? 'Na fazenda do produtor' : 'Na sua casa' }}
            </p>
          </div>
          <div class="rounded-card border border-gray-100 p-4">
            <p class="text-[11px] font-semibold uppercase tracking-wide text-gray-500">Próxima cesta</p>
            <p class="mt-1 text-sm font-semibold text-gray-900">{{ formatNextDelivery() }}</p>
            <p class="mt-1 text-xs text-gray-600">Quinta-feira é dia de feira.</p>
          </div>
        </div>

        <div class="mt-7 rounded-card border border-gray-100 p-5 text-left">
          <h2 class="text-sm font-bold text-gray-900">Acompanhe cada etapa</h2>
          <div class="mt-4">
            <OrderTimeline :order="order" />
          </div>
        </div>

        <p class="mt-5 text-xs leading-relaxed text-gray-500">
          Este é um protótipo de frontend: nenhuma cobrança foi feita e nenhum e-mail foi enviado.
          O pedido fica salvo apenas neste navegador.
        </p>

        <div class="mt-6 flex flex-wrap justify-center gap-3">
          <RouterLink
            :to="{ name: 'pedido', params: { id: order.id } }"
            class="inline-flex h-11 items-center gap-2 rounded-full bg-brand-600 px-5 text-sm font-semibold text-white hover:bg-brand-700"
          >
            <font-awesome-icon :icon="faLocationDot" />
            Acompanhar pedido
            <font-awesome-icon :icon="faArrowRight" />
          </RouterLink>
          <RouterLink
            :to="{ name: 'conta', query: { aba: 'pedidos' } }"
            class="inline-flex h-11 items-center rounded-full border border-gray-200 px-5 text-sm font-semibold text-gray-700 hover:border-brand-300"
          >
            Ver meus pedidos
          </RouterLink>
          <RouterLink
            to="/mercado"
            class="inline-flex h-11 items-center rounded-full border border-gray-200 px-5 text-sm font-semibold text-gray-700 hover:border-brand-300"
          >
            Continuar comprando
          </RouterLink>
        </div>
      </div>
    </div>

    <div v-else class="mx-auto mt-10 max-w-lg rounded-card border border-dashed border-gray-200 bg-white p-10 text-center">
      <span class="mx-auto grid h-14 w-14 place-items-center rounded-full bg-gray-100 text-xl text-gray-400">
        <font-awesome-icon :icon="faReceipt" />
      </span>
      <h1 class="mt-4 text-xl font-bold text-gray-900">Pedido não encontrado</h1>
      <p class="mt-1 text-sm text-gray-600">
        Este pedido pode ter sido feito em outro navegador ou já saiu do histórico local.
      </p>
      <RouterLink
        to="/mercado"
        class="mt-5 inline-flex h-11 items-center rounded-full bg-brand-600 px-5 text-sm font-semibold text-white hover:bg-brand-700"
      >
        Ir ao mercado
      </RouterLink>
    </div>
  </div>
</template>
