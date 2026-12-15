<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import {
  faArrowDown,
  faArrowTrendUp,
  faCircleCheck,
  faCircleInfo,
  faClock,
  faDownload,
  faReceipt,
  faSackDollar,
  faWallet,
} from '@fortawesome/free-solid-svg-icons'
import type { Order } from '@/types'
import { useProducerStore } from '@/stores/producer'
import { brl } from '@/services/format'
import { formatOrderDate, isFinalStatus, statusLabels, statusTones } from '@/services/orders'
import BaseBadge from '@/components/ui/BaseBadge.vue'

type Period = '7' | '30' | 'all'

const store = useProducerStore()
const period = ref<Period>('30')

const FEE_RATE = 0.12

const periods: Array<{ value: Period; label: string }> = [
  { value: '7', label: '7 dias' },
  { value: '30', label: '30 dias' },
  { value: 'all', label: 'Tudo' },
]

const filtered = computed(() => {
  if (period.value === 'all') return store.allOrders
  const days = Number(period.value)
  const start = new Date()
  start.setDate(start.getDate() - (days - 1))
  start.setHours(0, 0, 0, 0)
  return store.allOrders.filter((order) => new Date(order.createdAt) >= start)
})

const valid = computed(() => filtered.value.filter((order) => order.status !== 'cancelled'))
const paid = computed(() =>
  valid.value.filter((order) => order.status === 'delivered' || order.status === 'picked_up'),
)
const pending = computed(() =>
  valid.value.filter((order) => !isFinalStatus(order.status)),
)

const gross = computed(() => valid.value.reduce((sum, order) => sum + order.total, 0))
const paidGross = computed(() => paid.value.reduce((sum, order) => sum + order.total, 0))
const pendingGross = computed(() => pending.value.reduce((sum, order) => sum + order.total, 0))
const fee = computed(() => gross.value * FEE_RATE)
const net = computed(() => gross.value - fee.value)
const pendingNet = computed(() => pendingGross.value * (1 - FEE_RATE))

const averageTicket = computed(() =>
  valid.value.length ? gross.value / valid.value.length : 0,
)

function netOf(order: Order) {
  return order.total * (1 - FEE_RATE)
}

function feeOf(order: Order) {
  return order.total * FEE_RATE
}

function downloadCsv() {
  const header = ['Pedido', 'Data', 'Cliente', 'Total', 'Taxa', 'Repasse', 'Status']
  const rows = filtered.value.map((order) => [
    order.id,
    formatOrderDate(order.createdAt),
    order.customer.name,
    order.total.toFixed(2).replace('.', ','),
    feeOf(order).toFixed(2).replace('.', ','),
    netOf(order).toFixed(2).replace('.', ','),
    statusLabels[order.status],
  ])
  const csv = [header, ...rows]
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(';'))
    .join('\r\n')
  const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `hora-da-feira-repasses-${period.value}.csv`
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 class="text-xl font-bold text-gray-900">Ganhos e repasses</h2>
        <p class="text-sm text-gray-600">Acompanhe o que já foi pago e o que ainda vai cair.</p>
      </div>
      <button
        type="button"
        class="inline-flex h-10 items-center gap-2 rounded-full border border-brand-200 bg-white px-4 text-sm font-semibold text-brand-800 hover:border-brand-400"
        @click="downloadCsv"
      >
        <font-awesome-icon :icon="faDownload" />
        Exportar CSV
      </button>
    </div>

    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <div class="card-surface p-4">
        <div class="flex items-center justify-between">
          <p class="text-xs font-semibold uppercase tracking-wide text-gray-500">Faturamento bruto</p>
          <font-awesome-icon :icon="faArrowTrendUp" class="text-brand-600" />
        </div>
        <p class="mt-2 text-2xl font-extrabold text-gray-900">{{ brl(gross) }}</p>
        <p class="text-xs text-gray-500">{{ valid.length }} pedidos no período</p>
      </div>
      <div class="card-surface p-4">
        <div class="flex items-center justify-between">
          <p class="text-xs font-semibold uppercase tracking-wide text-gray-500">Repasse líquido</p>
          <font-awesome-icon :icon="faSackDollar" class="text-brand-600" />
        </div>
        <p class="mt-2 text-2xl font-extrabold text-brand-800">{{ brl(net) }}</p>
        <p class="text-xs text-gray-500">após taxa de 12%</p>
      </div>
      <div class="card-surface p-4">
        <div class="flex items-center justify-between">
          <p class="text-xs font-semibold uppercase tracking-wide text-gray-500">Já repassado</p>
          <font-awesome-icon :icon="faCircleCheck" class="text-brand-600" />
        </div>
        <p class="mt-2 text-2xl font-extrabold text-gray-900">{{ brl(paidGross * (1 - FEE_RATE)) }}</p>
        <p class="text-xs text-gray-500">{{ paid.length }} pedidos concluídos</p>
      </div>
      <div class="card-surface p-4">
        <div class="flex items-center justify-between">
          <p class="text-xs font-semibold uppercase tracking-wide text-gray-500">A receber</p>
          <font-awesome-icon :icon="faClock" class="text-tomato-600" />
        </div>
        <p class="mt-2 text-2xl font-extrabold text-gray-900">{{ brl(pendingNet) }}</p>
        <p class="text-xs text-gray-500">{{ pending.length }} pedidos em andamento</p>
      </div>
    </div>

    <section class="card-surface p-5">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 class="font-bold text-gray-900">Extrato de pedidos</h3>
          <p class="text-xs text-gray-500">Taxa da plataforma, repasse e status de cada pedido.</p>
        </div>
        <div class="flex rounded-full border border-gray-200 bg-gray-50 p-1">
          <button
            v-for="option in periods"
            :key="option.value"
            type="button"
            class="rounded-full px-3 py-1.5 text-xs font-semibold transition"
            :class="
              period === option.value
                ? 'bg-white text-brand-800 shadow-sm'
                : 'text-gray-500 hover:text-gray-800'
            "
            @click="period = option.value"
          >
            {{ option.label }}
          </button>
        </div>
      </div>

      <div class="mt-4 grid gap-3 sm:grid-cols-3">
        <div class="rounded-lg bg-gray-50 px-3 py-2">
          <p class="text-[11px] font-medium text-gray-500">Taxa da plataforma</p>
          <p class="text-sm font-bold text-gray-900">{{ brl(fee) }}</p>
        </div>
        <div class="rounded-lg bg-gray-50 px-3 py-2">
          <p class="text-[11px] font-medium text-gray-500">Ticket médio</p>
          <p class="text-sm font-bold text-gray-900">{{ brl(averageTicket) }}</p>
        </div>
        <div class="rounded-lg bg-gray-50 px-3 py-2">
          <p class="text-[11px] font-medium text-gray-500">Pedidos pagos</p>
          <p class="text-sm font-bold text-gray-900">{{ brl(paidGross) }}</p>
        </div>
      </div>

      <div
        v-if="!filtered.length"
        class="mt-4 rounded-card border border-dashed border-gray-200 p-8 text-center"
      >
        <span class="mx-auto grid h-12 w-12 place-items-center rounded-full bg-brand-50 text-brand-700">
          <font-awesome-icon :icon="faReceipt" />
        </span>
        <p class="mt-3 text-sm font-semibold text-gray-900">Nenhum pedido neste período</p>
        <p class="mt-1 text-xs text-gray-500">Ajuste o filtro para ver o histórico completo.</p>
      </div>

      <div v-else class="mt-4 overflow-x-auto">
        <table class="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr class="border-b border-gray-100 text-[11px] uppercase tracking-wide text-gray-500">
              <th scope="col" class="pb-2 font-semibold">Pedido</th>
              <th scope="col" class="pb-2 font-semibold">Cliente</th>
              <th scope="col" class="pb-2 text-right font-semibold">Total</th>
              <th scope="col" class="pb-2 text-right font-semibold">Taxa</th>
              <th scope="col" class="pb-2 text-right font-semibold">Repasse</th>
              <th scope="col" class="pb-2 text-right font-semibold">Status</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-50">
            <tr v-for="order in filtered" :key="order.id">
              <td class="py-2.5">
                <p class="font-semibold text-gray-900">#{{ order.id }}</p>
                <p class="text-[11px] text-gray-500">{{ formatOrderDate(order.createdAt) }}</p>
              </td>
              <td class="py-2.5 text-gray-700">{{ order.customer.name }}</td>
              <td class="py-2.5 text-right font-medium text-gray-900">{{ brl(order.total) }}</td>
              <td class="py-2.5 text-right text-gray-500">−{{ brl(feeOf(order)) }}</td>
              <td class="py-2.5 text-right font-semibold text-brand-800">
                {{ order.status === 'cancelled' ? '—' : brl(netOf(order)) }}
              </td>
              <td class="py-2.5 text-right">
                <BaseBadge :tone="statusTones[order.status]">{{ statusLabels[order.status] }}</BaseBadge>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <p class="mt-4 flex items-start gap-2 rounded-lg bg-brand-50 px-3 py-2 text-[11px] leading-relaxed text-brand-800">
        <font-awesome-icon :icon="faCircleInfo" class="mt-0.5" />
        Repasses simulados com taxa fixa de 12%. Pedidos entregues ou retirados contam como pagos.
      </p>
    </section>

    <section class="grid gap-4 sm:grid-cols-2">
      <div class="card-surface p-5">
        <div class="flex items-center gap-2">
          <span class="grid h-9 w-9 place-items-center rounded-full bg-brand-50 text-brand-700">
            <font-awesome-icon :icon="faWallet" />
          </span>
          <div>
            <h3 class="text-sm font-bold text-gray-900">Próximo repasse</h3>
            <p class="text-xs text-gray-500">Toda quinta-feira, após as entregas.</p>
          </div>
        </div>
        <p class="mt-3 text-2xl font-extrabold text-gray-900">{{ brl(pendingNet) }}</p>
        <p class="mt-1 flex items-center gap-1.5 text-xs text-gray-500">
          <font-awesome-icon :icon="faArrowDown" class="text-brand-600" />
          {{ pending.length }} pedidos aguardando conclusão
        </p>
      </div>
      <div class="rounded-card border border-dashed border-brand-300 bg-brand-50/50 p-5">
        <p class="text-xs font-semibold uppercase tracking-wide text-brand-700">Dica</p>
        <p class="mt-1 text-sm leading-relaxed text-gray-700">
          Mantenha a agenda atualizada e confirme as entregas para liberar o repasse mais rápido.
        </p>
        <RouterLink
          to="/produtor/disponibilidade"
          class="mt-3 inline-flex h-10 items-center gap-2 rounded-full border border-brand-300 bg-white px-4 text-sm font-semibold text-brand-800 hover:border-brand-500"
        >
          Ajustar agenda
        </RouterLink>
      </div>
    </section>
  </div>
</template>
