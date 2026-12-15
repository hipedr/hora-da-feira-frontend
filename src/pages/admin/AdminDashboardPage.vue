<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import {
  faArrowRight,
  faArrowTrendUp,
  faBoxOpen,
  faCircleExclamation,
  faClipboardList,
  faClock,
  faMotorcycle,
  faSackDollar,
  faTractor,
  faTriangleExclamation,
  faUsers,
} from '@fortawesome/free-solid-svg-icons'
import { useAdminStore } from '@/stores/admin'
import { useCatalogStore } from '@/stores/catalog'
import { brl } from '@/services/format'
import { formatOrderDate, statusLabels, statusTones } from '@/services/orders'
import BaseBadge from '@/components/ui/BaseBadge.vue'

const store = useAdminStore()
const catalog = useCatalogStore()

const maxDay = computed(() => Math.max(1, ...store.salesByDay.map((day) => day.total)))

const recentOrders = computed(() => store.platformOrders.slice(0, 6))

const lowStock = computed(() =>
  catalog.allProducts
    .filter((product) => product.active !== false && product.stock <= 8)
    .slice(0, 5),
)

const statusSummary = computed(() => {
  const entries: Array<{ label: string; count: number }> = []
  const counts = new Map<string, number>()
  for (const order of store.platformOrders) {
    counts.set(order.status, (counts.get(order.status) ?? 0) + 1)
  }
  for (const [status, count] of counts) {
    entries.push({ label: statusLabels[status as keyof typeof statusLabels] ?? status, count })
  }
  return entries.sort((a, b) => b.count - a.count)
})
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 class="text-xl font-bold text-gray-900">Visão geral</h2>
        <p class="text-sm text-gray-600">Indicadores da operação nesta demonstração.</p>
      </div>
      <BaseBadge tone="brand">
        <font-awesome-icon :icon="faClock" class="text-[9px]" />
        Atualizado agora
      </BaseBadge>
    </div>

    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <div class="card-surface p-4">
        <div class="flex items-center justify-between">
          <p class="text-xs font-semibold uppercase tracking-wide text-gray-500">GMV total</p>
          <font-awesome-icon :icon="faArrowTrendUp" class="text-brand-600" />
        </div>
        <p class="mt-2 text-2xl font-extrabold text-gray-900">{{ brl(store.gmv) }}</p>
        <p class="text-xs text-gray-500">{{ store.validOrders.length }} pedidos válidos</p>
      </div>
      <div class="card-surface p-4">
        <div class="flex items-center justify-between">
          <p class="text-xs font-semibold uppercase tracking-wide text-gray-500">Pedidos hoje</p>
          <font-awesome-icon :icon="faClipboardList" class="text-brand-600" />
        </div>
        <p class="mt-2 text-2xl font-extrabold text-gray-900">{{ store.todayOrders.length }}</p>
        <p class="text-xs text-gray-500">{{ brl(store.todayGmv) }} hoje</p>
      </div>
      <div class="card-surface p-4">
        <div class="flex items-center justify-between">
          <p class="text-xs font-semibold uppercase tracking-wide text-gray-500">Produtores ativos</p>
          <font-awesome-icon :icon="faTractor" class="text-brand-600" />
        </div>
        <p class="mt-2 text-2xl font-extrabold text-gray-900">{{ store.approvedProducers }}</p>
        <p class="text-xs text-gray-500">{{ store.pendingProducers }} aguardando aprovação</p>
      </div>
      <div class="card-surface p-4">
        <div class="flex items-center justify-between">
          <p class="text-xs font-semibold uppercase tracking-wide text-gray-500">Tempo médio de entrega</p>
          <font-awesome-icon :icon="faMotorcycle" class="text-brand-600" />
        </div>
        <p class="mt-2 text-2xl font-extrabold text-gray-900">38 min</p>
        <p class="text-xs text-gray-500">meta da plataforma: 45 min</p>
      </div>
    </div>

    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <RouterLink
        to="/admin/produtores"
        class="flex items-center gap-3 rounded-card border border-gray-100 bg-white p-4 shadow-soft transition hover:border-brand-200"
      >
        <span class="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-tomato-50 text-tomato-700">
          <font-awesome-icon :icon="faTractor" />
        </span>
        <div class="min-w-0 flex-1">
          <p class="text-sm font-semibold text-gray-900">{{ store.pendingProducers }} produtores na fila</p>
          <p class="text-xs text-gray-500">aprovação de cadastro</p>
        </div>
        <font-awesome-icon :icon="faArrowRight" class="text-xs text-gray-400" />
      </RouterLink>
      <RouterLink
        to="/admin/entregadores"
        class="flex items-center gap-3 rounded-card border border-gray-100 bg-white p-4 shadow-soft transition hover:border-brand-200"
      >
        <span class="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700">
          <font-awesome-icon :icon="faMotorcycle" />
        </span>
        <div class="min-w-0 flex-1">
          <p class="text-sm font-semibold text-gray-900">{{ store.pendingCouriers }} entregadores na fila</p>
          <p class="text-xs text-gray-500">liberação de corridas</p>
        </div>
        <font-awesome-icon :icon="faArrowRight" class="text-xs text-gray-400" />
      </RouterLink>
      <RouterLink
        to="/admin/financeiro"
        class="flex items-center gap-3 rounded-card border border-gray-100 bg-white p-4 shadow-soft transition hover:border-brand-200"
      >
        <span class="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-tomato-50 text-tomato-700">
          <font-awesome-icon :icon="faCircleExclamation" />
        </span>
        <div class="min-w-0 flex-1">
          <p class="text-sm font-semibold text-gray-900">{{ store.openDisputes }} disputas abertas</p>
          <p class="text-xs text-gray-500">mediação financeira</p>
        </div>
        <font-awesome-icon :icon="faArrowRight" class="text-xs text-gray-400" />
      </RouterLink>
      <RouterLink
        to="/admin/usuarios"
        class="flex items-center gap-3 rounded-card border border-gray-100 bg-white p-4 shadow-soft transition hover:border-brand-200"
      >
        <span class="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700">
          <font-awesome-icon :icon="faUsers" />
        </span>
        <div class="min-w-0 flex-1">
          <p class="text-sm font-semibold text-gray-900">{{ store.users.length }} usuários</p>
          <p class="text-xs text-gray-500">compradores, produtores e entregadores</p>
        </div>
        <font-awesome-icon :icon="faArrowRight" class="text-xs text-gray-400" />
      </RouterLink>
    </div>

    <div class="grid gap-5 lg:grid-cols-[1fr_340px]">
      <section class="card-surface p-5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="font-bold text-gray-900">GMV dos últimos 7 dias</h3>
            <p class="text-xs text-gray-500">Pedidos válidos por dia.</p>
          </div>
          <BaseBadge tone="brand">{{ brl(store.gmv) }} no total</BaseBadge>
        </div>
        <div class="mt-5 flex h-44 items-end gap-2 sm:gap-3">
          <div
            v-for="day in store.salesByDay"
            :key="day.label"
            class="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5"
          >
            <p class="text-[10px] font-semibold text-gray-600">
              {{ day.total ? brl(day.total) : '—' }}
            </p>
            <div
              class="w-full rounded-t-md bg-brand-500 transition-[height]"
              :style="{ height: `${Math.max(4, (day.total / maxDay) * 68)}%` }"
              :title="`${day.count} pedidos — ${brl(day.total)}`"
            />
            <span class="text-[10px] font-medium capitalize text-gray-500">{{ day.label }}</span>
          </div>
        </div>

        <div class="mt-5 grid gap-2 border-t border-gray-100 pt-4 sm:grid-cols-3">
          <div>
            <p class="text-[11px] uppercase tracking-wide text-gray-500">Ticket médio</p>
            <p class="text-sm font-bold text-gray-900">{{ brl(store.averageTicket) }}</p>
          </div>
          <div>
            <p class="text-[11px] uppercase tracking-wide text-gray-500">Receita de comissão</p>
            <p class="text-sm font-bold text-gray-900">{{ brl(store.commissionRevenue) }}</p>
          </div>
          <div>
            <p class="text-[11px] uppercase tracking-wide text-gray-500">Repasses pagos</p>
            <p class="text-sm font-bold text-gray-900">{{ brl(store.paidPayouts) }}</p>
          </div>
        </div>
      </section>

      <aside class="space-y-4">
        <div class="card-surface p-5">
          <div class="flex items-center justify-between gap-2">
            <h3 class="font-bold text-gray-900">Top produtores</h3>
            <RouterLink to="/admin/produtores" class="text-xs font-semibold text-brand-700 hover:underline">
              Ver todos
            </RouterLink>
          </div>
          <ul class="mt-3 space-y-3">
            <li
              v-for="(producer, index) in store.topProducers"
              :key="producer.name"
              class="flex items-center gap-2"
            >
              <span class="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-50 text-[11px] font-bold text-brand-800">
                {{ index + 1 }}
              </span>
              <div class="min-w-0 flex-1">
                <p class="truncate text-sm font-medium text-gray-900">{{ producer.name }}</p>
                <p class="text-[11px] text-gray-500">{{ producer.orders }} pedidos</p>
              </div>
              <p class="text-sm font-bold text-gray-900">{{ brl(producer.total) }}</p>
            </li>
          </ul>
        </div>

        <div class="card-surface p-5">
          <div class="flex items-center justify-between gap-2">
            <h3 class="font-bold text-gray-900">Estoque baixo</h3>
            <font-awesome-icon :icon="faTriangleExclamation" class="text-tomato-500" />
          </div>
          <p class="text-xs text-gray-500">Produtos ativos com 8 unidades ou menos.</p>
          <ul class="mt-3 space-y-2">
            <li v-for="product in lowStock" :key="product.id" class="flex items-center gap-2">
              <img :src="product.image" :alt="product.name" class="h-8 w-8 rounded-md object-cover" />
              <div class="min-w-0 flex-1">
                <p class="truncate text-sm text-gray-900">{{ product.name }}</p>
                <p class="text-[11px] text-gray-500">{{ product.stock }} {{ product.unit }}</p>
              </div>
              <BaseBadge :tone="product.stock <= 4 ? 'tomato' : 'neutral'">{{ product.stock }}</BaseBadge>
            </li>
            <li v-if="!lowStock.length" class="text-xs text-gray-500">Todos os estoques estão saudáveis.</li>
          </ul>
        </div>
      </aside>
    </div>

    <section class="card-surface p-5">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 class="font-bold text-gray-900">Pedidos recentes</h3>
          <p class="text-xs text-gray-500">Últimas movimentações da plataforma.</p>
        </div>
        <RouterLink
          to="/admin/pedidos"
          class="inline-flex h-9 items-center gap-1.5 rounded-full border border-gray-200 px-3 text-xs font-semibold text-gray-700 hover:border-brand-300"
        >
          Ver todos
          <font-awesome-icon :icon="faArrowRight" class="text-[9px]" />
        </RouterLink>
      </div>

      <div class="mt-3 overflow-x-auto">
        <table class="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr class="border-b border-gray-100 text-[11px] uppercase tracking-wide text-gray-500">
              <th scope="col" class="pb-2 font-semibold">Pedido</th>
              <th scope="col" class="pb-2 font-semibold">Cliente</th>
              <th scope="col" class="pb-2 font-semibold">Produtor</th>
              <th scope="col" class="pb-2 text-right font-semibold">Total</th>
              <th scope="col" class="pb-2 text-right font-semibold">Status</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-50">
            <tr v-for="order in recentOrders" :key="order.id">
              <td class="py-2.5">
                <RouterLink
                  :to="`/admin/pedidos/${order.id}`"
                  class="font-semibold text-gray-900 hover:text-brand-700"
                >
                  #{{ order.id }}
                </RouterLink>
                <p class="text-[11px] text-gray-500">{{ formatOrderDate(order.createdAt) }}</p>
              </td>
              <td class="py-2.5 text-gray-700">{{ order.customer.name }}</td>
              <td class="py-2.5 text-gray-700">{{ order.producerNames[0] }}</td>
              <td class="py-2.5 text-right font-medium text-gray-900">{{ brl(order.total) }}</td>
              <td class="py-2.5 text-right">
                <BaseBadge :tone="statusTones[order.status]">{{ statusLabels[order.status] }}</BaseBadge>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <RouterLink
        to="/admin/cestas"
        class="rounded-card border border-gray-100 bg-white p-4 shadow-soft transition hover:border-brand-200"
      >
        <font-awesome-icon :icon="faBoxOpen" class="text-brand-600" />
        <p class="mt-2 text-sm font-semibold text-gray-900">Cestas e assinaturas</p>
        <p class="text-xs text-gray-500">Planos ativos e pausas da semana</p>
      </RouterLink>
      <RouterLink
        to="/admin/categorias"
        class="rounded-card border border-gray-100 bg-white p-4 shadow-soft transition hover:border-brand-200"
      >
        <font-awesome-icon :icon="faSackDollar" class="text-brand-600" />
        <p class="mt-2 text-sm font-semibold text-gray-900">Categorias e banners</p>
        <p class="text-xs text-gray-500">Curadoria da vitrine</p>
      </RouterLink>
      <RouterLink
        to="/admin/financeiro"
        class="rounded-card border border-gray-100 bg-white p-4 shadow-soft transition hover:border-brand-200"
      >
        <font-awesome-icon :icon="faSackDollar" class="text-brand-600" />
        <p class="mt-2 text-sm font-semibold text-gray-900">Financeiro</p>
        <p class="text-xs text-gray-500">Repasses, taxas e disputas</p>
      </RouterLink>
      <RouterLink
        to="/admin/configuracoes"
        class="rounded-card border border-gray-100 bg-white p-4 shadow-soft transition hover:border-brand-200"
      >
        <font-awesome-icon :icon="faTractor" class="text-brand-600" />
        <p class="mt-2 text-sm font-semibold text-gray-900">Configurações</p>
        <p class="text-xs text-gray-500">Regras de entrega e comissão</p>
      </RouterLink>
    </div>

    <section class="card-surface p-5">
      <h3 class="font-bold text-gray-900">Pedidos por status</h3>
      <div class="mt-3 flex flex-wrap gap-2">
        <span
          v-for="entry in statusSummary"
          :key="entry.label"
          class="inline-flex items-center gap-2 rounded-full bg-gray-50 px-3 py-1.5 text-xs font-medium text-gray-700"
        >
          {{ entry.label }}
          <span class="rounded-full bg-white keep-white px-1.5 text-[11px] font-bold text-gray-900">{{ entry.count }}</span>
        </span>
      </div>
    </section>
  </div>
</template>
