<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  faArrowTrendUp,
  faCircleCheck,
  faCircleExclamation,
  faDownload,
  faReceipt,
  faRotateLeft,
  faSackDollar,
  faWallet,
} from '@fortawesome/free-solid-svg-icons'
import { useAdminStore } from '@/stores/admin'
import { brl } from '@/services/format'
import { formatOrderDate, statusLabels, statusTones } from '@/services/orders'
import BaseBadge from '@/components/ui/BaseBadge.vue'

type Filter = 'todos' | 'pendentes' | 'pagos' | 'estornados'

const store = useAdminStore()
const filter = ref<Filter>('todos')
const notice = ref('')

const filters: Array<{ value: Filter; label: string }> = [
  { value: 'todos', label: 'Todos' },
  { value: 'pendentes', label: 'A repassar' },
  { value: 'pagos', label: 'Repassados' },
  { value: 'estornados', label: 'Estornados' },
]

const transactions = computed(() => {
  const entries = store.transactions
  if (filter.value === 'pendentes') {
    return entries.filter((entry) => !['delivered', 'picked_up', 'cancelled'].includes(entry.status))
  }
  if (filter.value === 'pagos') {
    return entries.filter((entry) => ['delivered', 'picked_up'].includes(entry.status))
  }
  if (filter.value === 'estornados') {
    return entries.filter((entry) => entry.status === 'cancelled')
  }
  return entries
})

const filteredFee = computed(() =>
  transactions.value
    .filter((entry) => entry.status !== 'cancelled')
    .reduce((sum, entry) => sum + entry.fee, 0),
)

const openDisputes = computed(() => store.disputes.filter((entry) => entry.status === 'open'))

function resolve(id: string) {
  store.resolveDispute(id)
  notice.value = 'Disputa resolvida. O histórico financeiro foi atualizado.'
  window.setTimeout(() => (notice.value = ''), 4000)
}

function downloadCsv() {
  const header = ['Pedido', 'Data', 'Cliente', 'Produtor', 'Total', 'Taxa', 'Repasse', 'Status']
  const rows = transactions.value.map((entry) => [
    entry.orderId,
    formatOrderDate(entry.createdAt),
    entry.customer,
    entry.producerName,
    entry.total.toFixed(2).replace('.', ','),
    entry.fee.toFixed(2).replace('.', ','),
    entry.payout.toFixed(2).replace('.', ','),
    statusLabels[entry.status],
  ])
  const csv = [header, ...rows]
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(';'))
    .join('\r\n')
  const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `hora-da-feira-financeiro-${filter.value}.csv`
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
        <h2 class="text-xl font-bold text-gray-900">Financeiro</h2>
        <p class="text-sm text-gray-600">Comissões, repasses, estornos e disputas da plataforma.</p>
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

    <div
      v-if="notice"
      class="rounded-card border border-brand-200 bg-brand-50 px-4 py-3 text-sm font-medium text-brand-800"
      aria-live="polite"
    >
      {{ notice }}
    </div>

    <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <div class="card-surface p-4">
        <div class="flex items-center justify-between">
          <p class="text-xs font-semibold uppercase tracking-wide text-gray-500">GMV</p>
          <font-awesome-icon :icon="faArrowTrendUp" class="text-brand-600" />
        </div>
        <p class="mt-2 text-xl font-extrabold text-gray-900">{{ brl(store.gmv) }}</p>
        <p class="text-xs text-gray-500">{{ store.validOrders.length }} pedidos válidos</p>
      </div>
      <div class="card-surface p-4">
        <div class="flex items-center justify-between">
          <p class="text-xs font-semibold uppercase tracking-wide text-gray-500">Receita de comissão</p>
          <font-awesome-icon :icon="faSackDollar" class="text-brand-600" />
        </div>
        <p class="mt-2 text-xl font-extrabold text-brand-800">{{ brl(store.commissionRevenue) }}</p>
        <p class="text-xs text-gray-500">{{ store.settings.commission }}% por pedido</p>
      </div>
      <div class="card-surface p-4">
        <div class="flex items-center justify-between">
          <p class="text-xs font-semibold uppercase tracking-wide text-gray-500">A repassar</p>
          <font-awesome-icon :icon="faWallet" class="text-tomato-600" />
        </div>
        <p class="mt-2 text-xl font-extrabold text-gray-900">{{ brl(store.pendingPayouts) }}</p>
        <p class="text-xs text-gray-500">pedidos em andamento</p>
      </div>
      <div class="card-surface p-4">
        <div class="flex items-center justify-between">
          <p class="text-xs font-semibold uppercase tracking-wide text-gray-500">Repassado</p>
          <font-awesome-icon :icon="faCircleCheck" class="text-brand-600" />
        </div>
        <p class="mt-2 text-xl font-extrabold text-gray-900">{{ brl(store.paidPayouts) }}</p>
        <p class="text-xs text-gray-500">{{ brl(store.refundedTotal) }} estornados</p>
      </div>
    </div>

    <section class="card-surface p-5">
      <div class="flex flex-wrap items-start justify-between gap-3">
        <div class="flex items-start gap-2">
          <span class="grid h-9 w-9 place-items-center rounded-full bg-tomato-50 text-tomato-700">
            <font-awesome-icon :icon="faCircleExclamation" />
          </span>
          <div>
            <h3 class="text-sm font-bold text-gray-900">Disputas</h3>
            <p class="text-xs text-gray-500">{{ openDisputes.length }} aguardando mediação.</p>
          </div>
        </div>
        <BaseBadge :tone="openDisputes.length ? 'tomato' : 'success'">
          {{ openDisputes.length ? `${openDisputes.length} abertas` : 'Tudo em ordem' }}
        </BaseBadge>
      </div>

      <ul v-if="openDisputes.length" class="mt-3 divide-y divide-gray-50">
        <li v-for="dispute in openDisputes" :key="dispute.id" class="flex flex-wrap items-center gap-3 py-2.5">
          <div class="min-w-0 flex-1">
            <p class="text-sm font-semibold text-gray-900">#{{ dispute.orderId }} · {{ dispute.reason }}</p>
            <p class="text-[11px] text-gray-500">
              {{ dispute.customer }} · {{ formatOrderDate(dispute.openedAt) }} · {{ brl(dispute.amount) }}
            </p>
          </div>
          <button
            type="button"
            class="inline-flex h-8 items-center gap-1.5 rounded-full border border-brand-200 px-3 text-xs font-semibold text-brand-800 hover:border-brand-400"
            @click="resolve(dispute.id)"
          >
            <font-awesome-icon :icon="faCircleCheck" class="text-[9px]" />
            Resolver
          </button>
        </li>
      </ul>
      <p v-else class="mt-3 flex items-center gap-2 text-sm text-gray-600">
        <font-awesome-icon :icon="faRotateLeft" class="text-brand-600" />
        Nenhuma disputa aberta. Os últimos casos foram resolvidos.
      </p>
    </section>

    <section class="card-surface p-5">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 class="font-bold text-gray-900">Extrato de transações</h3>
          <p class="text-xs text-gray-500">{{ brl(filteredFee) }} em taxas no filtro atual.</p>
        </div>
        <div class="flex gap-1 overflow-x-auto rounded-full border border-gray-200 bg-gray-50 p-1">
          <button
            v-for="option in filters"
            :key="option.value"
            type="button"
            class="shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition"
            :class="
              filter === option.value
                ? 'bg-white text-brand-800 shadow-sm'
                : 'text-gray-500 hover:text-gray-800'
            "
            @click="filter = option.value"
          >
            {{ option.label }}
          </button>
        </div>
      </div>

      <div v-if="!transactions.length" class="mt-4 rounded-card border border-dashed border-gray-200 p-8 text-center">
        <span class="mx-auto grid h-12 w-12 place-items-center rounded-full bg-brand-50 text-brand-700">
          <font-awesome-icon :icon="faReceipt" />
        </span>
        <p class="mt-3 text-sm font-semibold text-gray-900">Nenhuma transação neste filtro</p>
        <p class="mt-1 text-xs text-gray-500">Ajuste o status para ver o extrato.</p>
      </div>

      <div v-else class="mt-4 overflow-x-auto">
        <table class="w-full min-w-[720px] text-left text-sm">
          <thead>
            <tr class="border-b border-gray-100 text-[11px] uppercase tracking-wide text-gray-500">
              <th scope="col" class="pb-2 font-semibold">Pedido</th>
              <th scope="col" class="pb-2 font-semibold">Cliente / produtor</th>
              <th scope="col" class="pb-2 text-right font-semibold">Total</th>
              <th scope="col" class="pb-2 text-right font-semibold">Taxa</th>
              <th scope="col" class="pb-2 text-right font-semibold">Repasse</th>
              <th scope="col" class="pb-2 text-right font-semibold">Status</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-50">
            <tr v-for="entry in transactions" :key="entry.id">
              <td class="py-2.5">
                <p class="font-semibold text-gray-900">#{{ entry.orderId }}</p>
                <p class="text-[11px] text-gray-500">{{ formatOrderDate(entry.createdAt) }}</p>
              </td>
              <td class="py-2.5">
                <p class="text-gray-800">{{ entry.customer }}</p>
                <p class="text-[11px] text-gray-500">{{ entry.producerName }}</p>
              </td>
              <td class="py-2.5 text-right font-medium text-gray-900">{{ brl(entry.total) }}</td>
              <td class="py-2.5 text-right text-brand-800">{{ brl(entry.fee) }}</td>
              <td class="py-2.5 text-right font-semibold text-gray-900">
                {{ entry.status === 'cancelled' ? '—' : brl(entry.payout) }}
              </td>
              <td class="py-2.5 text-right">
                <BaseBadge :tone="statusTones[entry.status]">{{ statusLabels[entry.status] }}</BaseBadge>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>
