<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import {
  faArrowRight,
  faBoxOpen,
  faCircleExclamation,
  faClipboardList,
  faMoneyBillTrendUp,
  faPlus,
  faReceipt,
  faSeedling,
  faTruckFast,
} from '@fortawesome/free-solid-svg-icons'
import type { Order } from '@/types'
import { useProducerStore } from '@/stores/producer'
import { brl, capitalizeFirst } from '@/services/format'
import { formatOrderDate, statusLabels, statusTones } from '@/services/orders'
import BaseBadge from '@/components/ui/BaseBadge.vue'

const store = useProducerStore()

const maxSale = computed(() => Math.max(...store.salesByDay.map((day) => day.total), 1))
const queuePreview = computed(() => store.queue.slice(0, 4))
const lowStockPreview = computed(() =>
  [...store.lowStock].sort((a, b) => a.stock - b.stock).slice(0, 4),
)

const today = capitalizeFirst(
  new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
  }).format(new Date()),
)

function actionLabel(order: Order) {
  if (order.status === 'confirmed') return 'Aceitar pedido'
  if (order.status === 'preparing') {
    return order.fulfillment === 'pickup' ? 'Marcar como pronto' : 'Despachar'
  }
  return 'Ver pedido'
}

function itemCount(order: Order) {
  return order.items.reduce((sum, item) => sum + item.qty, 0)
}
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 class="text-xl font-bold text-gray-900">Resumo de hoje</h2>
        <p class="text-sm text-gray-600">{{ today }}</p>
      </div>
      <RouterLink
        to="/produtor/produtos/novo"
        class="inline-flex h-10 items-center gap-2 rounded-full bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700"
      >
        <font-awesome-icon :icon="faPlus" />
        Novo produto
      </RouterLink>
    </div>

    <div
      v-if="store.lowStock.length"
      class="flex items-start gap-3 rounded-card border border-tomato-200 bg-tomato-50 px-4 py-3 text-sm text-tomato-800"
    >
      <font-awesome-icon :icon="faCircleExclamation" class="mt-0.5" />
      <p>
        <strong>{{ store.lowStock.length }}</strong>
        {{ store.lowStock.length === 1 ? 'produto está' : 'produtos estão' }} com estoque baixo.
        <RouterLink to="/produtor/produtos" class="font-semibold underline">Repor agora</RouterLink>
      </p>
    </div>

    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <div class="card-surface p-4">
        <div class="flex items-center justify-between">
          <p class="text-xs font-semibold uppercase tracking-wide text-gray-500">Pedidos hoje</p>
          <font-awesome-icon :icon="faClipboardList" class="text-brand-600" />
        </div>
        <p class="mt-2 text-2xl font-extrabold text-gray-900">{{ store.todayOrders.length }}</p>
        <p class="text-xs text-gray-500">{{ store.queue.length }} na fila de preparo</p>
      </div>
      <div class="card-surface p-4">
        <div class="flex items-center justify-between">
          <p class="text-xs font-semibold uppercase tracking-wide text-gray-500">Faturamento hoje</p>
          <font-awesome-icon :icon="faMoneyBillTrendUp" class="text-brand-600" />
        </div>
        <p class="mt-2 text-2xl font-extrabold text-gray-900">{{ brl(store.todayRevenue) }}</p>
        <p class="text-xs text-gray-500">Total da semana {{ brl(store.revenue) }}</p>
      </div>
      <div class="card-surface p-4">
        <div class="flex items-center justify-between">
          <p class="text-xs font-semibold uppercase tracking-wide text-gray-500">Ticket médio</p>
          <font-awesome-icon :icon="faReceipt" class="text-brand-600" />
        </div>
        <p class="mt-2 text-2xl font-extrabold text-gray-900">{{ brl(store.averageTicket) }}</p>
        <p class="text-xs text-gray-500">Todos os pedidos</p>
      </div>
      <div class="card-surface p-4">
        <div class="flex items-center justify-between">
          <p class="text-xs font-semibold uppercase tracking-wide text-gray-500">Assinantes</p>
          <font-awesome-icon :icon="faSeedling" class="text-brand-600" />
        </div>
        <p class="mt-2 text-2xl font-extrabold text-gray-900">
          {{ store.baskets.reduce((sum, basket) => sum + basket.subscribers, 0) }}
        </p>
        <p class="text-xs text-gray-500">{{ store.baskets.length }} cestas ativas</p>
      </div>
    </div>

    <div class="grid gap-5 xl:grid-cols-[1fr_340px]">
      <div class="space-y-5">
        <section class="card-surface p-5">
          <div class="flex items-center justify-between gap-3">
            <div>
              <h3 class="font-bold text-gray-900">Fila de pedidos</h3>
              <p class="text-xs text-gray-500">Pedidos que precisam da sua atenção.</p>
            </div>
            <RouterLink
              to="/produtor/pedidos"
              class="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:underline"
            >
              Ver todos
              <font-awesome-icon :icon="faArrowRight" class="text-[9px]" />
            </RouterLink>
          </div>

          <div v-if="!queuePreview.length" class="mt-4 rounded-card border border-dashed border-gray-200 p-8 text-center">
            <p class="text-sm font-medium text-gray-900">Nenhum pedido na fila</p>
            <p class="mt-1 text-xs text-gray-500">Quando chegar um pedido novo, ele aparece aqui.</p>
          </div>

          <ul v-else class="mt-4 divide-y divide-gray-100">
            <li v-for="order in queuePreview" :key="order.id" class="flex flex-wrap items-center gap-3 py-3 first:pt-0 last:pb-0">
              <span class="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700">
                <font-awesome-icon :icon="order.fulfillment === 'pickup' ? faBoxOpen : faTruckFast" />
              </span>
              <div class="min-w-0 flex-1">
                <p class="truncate text-sm font-semibold text-gray-900">
                  {{ order.customer.name }}
                  <span class="font-normal text-gray-500">· #{{ order.id }}</span>
                </p>
                <p class="text-xs text-gray-500">
                  {{ itemCount(order) }} itens · {{ order.windowLabel }} · {{ formatOrderDate(order.createdAt) }}
                </p>
              </div>
              <div class="text-right">
                <BaseBadge :tone="statusTones[order.status]">{{ statusLabels[order.status] }}</BaseBadge>
                <p class="mt-1 text-sm font-bold text-gray-900">{{ brl(order.total) }}</p>
              </div>
              <button
                type="button"
                class="inline-flex h-9 items-center gap-1.5 rounded-full bg-brand-600 px-3 text-xs font-semibold text-white hover:bg-brand-700"
                @click="store.advanceOrder(order.id)"
              >
                {{ actionLabel(order) }}
              </button>
            </li>
          </ul>
        </section>

        <section class="card-surface p-5">
          <h3 class="font-bold text-gray-900">Vendas dos últimos 7 dias</h3>
          <p class="text-xs text-gray-500">Valores simulados a partir dos pedidos deste navegador.</p>

          <div class="mt-5 flex h-32 items-end gap-2">
            <div
              v-for="day in store.salesByDay"
              :key="day.label"
              class="flex h-full flex-1 flex-col items-center justify-end gap-1"
            >
              <span class="text-[10px] font-semibold text-gray-500">
                {{ day.total ? brl(day.total) : '' }}
              </span>
              <div
                class="w-full rounded-t-md bg-brand-500/90 transition-[height] hover:bg-brand-600"
                :style="{ height: `${Math.max(4, (day.total / maxSale) * 100)}%` }"
                :title="`${day.label}: ${brl(day.total)}`"
              />
              <span class="text-[10px] capitalize text-gray-500">{{ day.label }}</span>
            </div>
          </div>
        </section>
      </div>

      <div class="space-y-5">
        <section class="card-surface p-5">
          <div class="flex items-center justify-between gap-2">
            <h3 class="font-bold text-gray-900">Estoque baixo</h3>
            <RouterLink to="/produtor/produtos" class="text-xs font-semibold text-brand-700 hover:underline">
              Gerenciar
            </RouterLink>
          </div>

          <p v-if="!lowStockPreview.length" class="mt-3 text-xs text-gray-500">
            Tudo certo! Nenhum produto com estoque crítico.
          </p>
          <ul v-else class="mt-3 space-y-3">
            <li v-for="product in lowStockPreview" :key="product.id" class="flex items-center gap-2">
              <img :src="product.image" :alt="product.name" class="h-9 w-9 rounded-lg object-cover" />
              <p class="min-w-0 flex-1 truncate text-sm text-gray-800">{{ product.name }}</p>
              <BaseBadge :tone="product.stock <= 5 ? 'tomato' : 'neutral'">
                {{ product.stock }} un.
              </BaseBadge>
            </li>
          </ul>
        </section>

        <section class="rounded-card border border-brand-100 bg-brand-50/60 p-5">
          <h3 class="font-bold text-brand-900">Atalhos</h3>
          <div class="mt-3 space-y-2 text-sm">
            <RouterLink
              to="/produtor/pedidos"
              class="flex items-center justify-between rounded-lg bg-white px-3 py-2 font-medium text-gray-700 hover:text-brand-700"
            >
              Ver fila de pedidos
              <font-awesome-icon :icon="faArrowRight" class="text-[10px]" />
            </RouterLink>
            <RouterLink
              to="/produtor/cestas/nova"
              class="flex items-center justify-between rounded-lg bg-white px-3 py-2 font-medium text-gray-700 hover:text-brand-700"
            >
              Montar nova cesta
              <font-awesome-icon :icon="faArrowRight" class="text-[10px]" />
            </RouterLink>
            <RouterLink
              to="/produtor/perfil"
              class="flex items-center justify-between rounded-lg bg-white px-3 py-2 font-medium text-gray-700 hover:text-brand-700"
            >
              Atualizar perfil da fazenda
              <font-awesome-icon :icon="faArrowRight" class="text-[10px]" />
            </RouterLink>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>
