<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  faCheck,
  faCircleCheck,
  faCircleXmark,
  faFileLines,
  faMagnifyingGlass,
  faRotateLeft,
  faTractor,
  faUserCheck,
} from '@fortawesome/free-solid-svg-icons'
import { useAdminStore, type AdminProducer } from '@/stores/admin'
import { brl } from '@/services/format'
import BaseBadge from '@/components/ui/BaseBadge.vue'

type Filter = 'todos' | 'pending' | 'approved' | 'rejected' | 'suspended'

const store = useAdminStore()
const filter = ref<Filter>('pending')
const query = ref('')
const expanded = ref<string | null>(null)
const notice = ref('')

const filters: Array<{ value: Filter; label: string }> = [
  { value: 'pending', label: 'Pendentes' },
  { value: 'approved', label: 'Aprovados' },
  { value: 'suspended', label: 'Suspensos' },
  { value: 'rejected', label: 'Recusados' },
  { value: 'todos', label: 'Todos' },
]

const counts = computed(() => ({
  pending: store.producers.filter((entry) => entry.status === 'pending').length,
  approved: store.producers.filter((entry) => entry.status === 'approved').length,
  suspended: store.producers.filter((entry) => entry.status === 'suspended').length,
  rejected: store.producers.filter((entry) => entry.status === 'rejected').length,
  todos: store.producers.length,
}))

const filtered = computed(() => {
  const term = query.value.trim().toLowerCase()
  return store.producers.filter((entry) => {
    if (filter.value !== 'todos' && entry.status !== filter.value) return false
    if (!term) return true
    return [entry.farm, entry.owner, entry.city, entry.email]
      .join(' ')
      .toLowerCase()
      .includes(term)
  })
})

const statusLabel: Record<AdminProducer['status'], string> = {
  pending: 'Aguardando análise',
  approved: 'Aprovado',
  rejected: 'Recusado',
  suspended: 'Suspenso',
}

const statusTone: Record<AdminProducer['status'], 'brand' | 'success' | 'tomato' | 'neutral'> = {
  pending: 'brand',
  approved: 'success',
  rejected: 'tomato',
  suspended: 'neutral',
}

function act(entry: AdminProducer, status: AdminProducer['status']) {
  store.setProducerStatus(entry.id, status)
  const messages: Record<AdminProducer['status'], string> = {
    approved: `${entry.farm} aprovado. O produtor já pode publicar produtos.`,
    rejected: `${entry.farm} recusado. O produtor foi avisado na demonstração.`,
    suspended: `${entry.farm} suspenso temporariamente.`,
    pending: `${entry.farm} voltou para a fila de análise.`,
  }
  notice.value = messages[status]
  window.setTimeout(() => (notice.value = ''), 4000)
}

function formatDate(iso: string) {
  return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' }).format(
    new Date(iso),
  )
}

const productRevenueHint = (entry: AdminProducer) =>
  entry.products ? `${entry.products} produtos publicados` : 'Sem produtos publicados'
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 class="text-xl font-bold text-gray-900">Produtores</h2>
        <p class="text-sm text-gray-600">Aprove cadastros, revise documentos e acompanhe a rede.</p>
      </div>
      <BaseBadge tone="brand">{{ store.approvedProducers }} ativos</BaseBadge>
    </div>

    <div
      v-if="notice"
      class="rounded-card border border-brand-200 bg-brand-50 px-4 py-3 text-sm font-medium text-brand-800"
      aria-live="polite"
    >
      {{ notice }}
    </div>

    <div class="card-surface p-4">
      <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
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
            {{ option.label }} {{ counts[option.value] }}
          </button>
        </div>

        <label class="flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-2">
          <font-awesome-icon :icon="faMagnifyingGlass" class="text-xs text-gray-400" />
          <input
            v-model="query"
            type="search"
            placeholder="Buscar fazenda, cidade…"
            aria-label="Buscar produtores"
            class="w-full bg-transparent text-sm outline-none sm:w-48"
          />
        </label>
      </div>
    </div>

    <div
      v-if="!filtered.length"
      class="rounded-card border border-dashed border-gray-200 bg-white p-10 text-center"
    >
      <span class="mx-auto grid h-12 w-12 place-items-center rounded-full bg-brand-50 text-brand-700">
        <font-awesome-icon :icon="faTractor" />
      </span>
      <p class="mt-3 text-sm font-semibold text-gray-900">Nenhum produtor neste filtro</p>
      <p class="mt-1 text-xs text-gray-500">Ajuste a busca ou selecione outra etapa.</p>
    </div>

    <ul v-else class="space-y-3">
      <li
        v-for="entry in filtered"
        :key="entry.id"
        class="card-surface p-4"
      >
        <div class="flex flex-wrap items-start gap-3">
          <span class="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700">
            <font-awesome-icon :icon="faTractor" />
          </span>
          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-center gap-2">
              <p class="text-sm font-bold text-gray-900">{{ entry.farm }}</p>
              <BaseBadge :tone="statusTone[entry.status]">{{ statusLabel[entry.status] }}</BaseBadge>
              <span v-if="entry.id.startsWith('ap-')" class="text-[11px] text-gray-400">novo cadastro</span>
            </div>
            <p class="mt-0.5 text-xs text-gray-500">
              {{ entry.owner }} · {{ entry.city }}, {{ entry.state }} · enviado em {{ formatDate(entry.submittedAt) }}
            </p>
            <p class="mt-1 text-[11px] text-gray-500">
              {{ entry.email }} · {{ entry.phone }} · {{ productRevenueHint(entry) }}
            </p>
          </div>
          <div class="flex flex-wrap gap-1.5">
            <button
              v-if="entry.status === 'pending'"
              type="button"
              class="inline-flex h-8 items-center gap-1.5 rounded-full bg-brand-600 px-3 text-xs font-semibold text-white hover:bg-brand-700"
              @click="act(entry, 'approved')"
            >
              <font-awesome-icon :icon="faCheck" class="text-[9px]" />
              Aprovar
            </button>
            <button
              v-if="entry.status === 'pending'"
              type="button"
              class="inline-flex h-8 items-center gap-1.5 rounded-full border border-tomato-200 px-3 text-xs font-semibold text-tomato-700 hover:bg-tomato-50"
              @click="act(entry, 'rejected')"
            >
              <font-awesome-icon :icon="faCircleXmark" class="text-[9px]" />
              Recusar
            </button>
            <button
              v-if="entry.status === 'approved'"
              type="button"
              class="inline-flex h-8 items-center gap-1.5 rounded-full border border-gray-200 px-3 text-xs font-semibold text-gray-700 hover:border-tomato-300 hover:text-tomato-700"
              @click="act(entry, 'suspended')"
            >
              Suspender
            </button>
            <button
              v-if="entry.status === 'suspended'"
              type="button"
              class="inline-flex h-8 items-center gap-1.5 rounded-full border border-brand-200 px-3 text-xs font-semibold text-brand-800 hover:border-brand-400"
              @click="act(entry, 'approved')"
            >
              <font-awesome-icon :icon="faRotateLeft" class="text-[9px]" />
              Reativar
            </button>
            <button
              v-if="entry.status === 'rejected'"
              type="button"
              class="inline-flex h-8 items-center gap-1.5 rounded-full border border-gray-200 px-3 text-xs font-semibold text-gray-700 hover:border-brand-300"
              @click="act(entry, 'pending')"
            >
              <font-awesome-icon :icon="faRotateLeft" class="text-[9px]" />
              Reabrir
            </button>
            <button
              type="button"
              class="inline-flex h-8 items-center gap-1.5 rounded-full border border-gray-200 px-3 text-xs font-semibold text-gray-700 hover:border-brand-300"
              :aria-expanded="expanded === entry.id"
              @click="expanded = expanded === entry.id ? null : entry.id"
            >
              <font-awesome-icon :icon="faFileLines" class="text-[9px]" />
              Documentos
            </button>
          </div>
        </div>

        <div v-if="expanded === entry.id" class="mt-3 rounded-card border border-gray-100 bg-gray-50 p-3">
          <div class="grid gap-3 sm:grid-cols-2">
            <div>
              <p class="text-[11px] font-semibold uppercase tracking-wide text-gray-500">Documentos</p>
              <ul class="mt-1.5 space-y-1">
                <li
                  v-for="document in entry.documents"
                  :key="document"
                  class="flex items-center gap-1.5 text-xs text-gray-700"
                >
                  <font-awesome-icon :icon="faCircleCheck" class="text-[9px] text-brand-600" />
                  {{ document }}
                </li>
              </ul>
            </div>
            <div>
              <p class="text-[11px] font-semibold uppercase tracking-wide text-gray-500">Resumo</p>
              <dl class="mt-1.5 grid grid-cols-2 gap-1 text-xs">
                <dt class="text-gray-500">Avaliação</dt>
                <dd class="font-medium text-gray-900">{{ entry.rating ? entry.rating.toFixed(1) : '—' }}</dd>
                <dt class="text-gray-500">Produtos</dt>
                <dd class="font-medium text-gray-900">{{ entry.products }}</dd>
                <dt class="text-gray-500">Cidade</dt>
                <dd class="font-medium text-gray-900">{{ entry.city }} — {{ entry.state }}</dd>
                <dt class="text-gray-500">Contato</dt>
                <dd class="truncate font-medium text-gray-900">{{ entry.phone }}</dd>
              </dl>
            </div>
          </div>
          <p class="mt-3 flex items-center gap-1.5 text-[11px] text-gray-500">
            <font-awesome-icon :icon="faUserCheck" class="text-brand-600" />
            Verificação simulada. Nenhum documento real é armazenado.
          </p>
        </div>
      </li>
    </ul>

    <div class="rounded-card border border-dashed border-brand-300 bg-brand-50/50 p-5">
      <p class="text-xs font-semibold uppercase tracking-wide text-brand-700">Meta de rede</p>
      <p class="mt-1 text-sm text-gray-700">
        {{ store.approvedProducers }} produtores ativos · {{ brl(store.gmv) }} de GMV acumulado na
        demonstração.
      </p>
    </div>
  </div>
</template>
