<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import {
  faBoxesStacked,
  faCirclePause,
  faCirclePlay,
  faMagnifyingGlass,
  faPen,
  faPlus,
  faTriangleExclamation,
} from '@fortawesome/free-solid-svg-icons'
import type { Product } from '@/types'
import { useCatalogStore } from '@/stores/catalog'
import { useProducerStore } from '@/stores/producer'
import { brl } from '@/services/format'
import BaseBadge from '@/components/ui/BaseBadge.vue'

const catalog = useCatalogStore()
const store = useProducerStore()

const query = ref('')
const filter = ref<'todos' | 'ativos' | 'pausados' | 'baixo'>('todos')
const selected = ref<string[]>([])
const notice = ref('')

const filters = [
  { id: 'todos', label: 'Todos' },
  { id: 'ativos', label: 'Ativos' },
  { id: 'pausados', label: 'Pausados' },
  { id: 'baixo', label: 'Estoque baixo' },
] as const

const filtered = computed(() => {
  const term = query.value.trim().toLowerCase()
  return store.products.filter((product) => {
    if (term && !product.name.toLowerCase().includes(term)) return false
    if (filter.value === 'ativos') return product.active
    if (filter.value === 'pausados') return !product.active
    if (filter.value === 'baixo') return product.stock <= 8
    return true
  })
})

function countFor(id: (typeof filters)[number]['id']) {
  if (id === 'ativos') return store.products.filter((product) => product.active).length
  if (id === 'pausados') return store.products.filter((product) => !product.active).length
  if (id === 'baixo') return store.products.filter((product) => product.stock <= 8).length
  return store.products.length
}

function isSelected(id: string) {
  return selected.value.includes(id)
}

function toggleSelected(id: string) {
  selected.value = isSelected(id)
    ? selected.value.filter((entry) => entry !== id)
    : [...selected.value, id]
}

const allVisibleSelected = computed(
  () => filtered.value.length > 0 && filtered.value.every((product) => isSelected(product.id)),
)

function toggleAll() {
  if (allVisibleSelected.value) {
    const visible = new Set(filtered.value.map((product) => product.id))
    selected.value = selected.value.filter((id) => !visible.has(id))
    return
  }
  selected.value = [...new Set([...selected.value, ...filtered.value.map((product) => product.id)])]
}

function flash(message: string) {
  notice.value = message
  window.setTimeout(() => (notice.value = ''), 3500)
}

function setActive(active: boolean) {
  const ids = [...selected.value]
  store.setProductsActive(ids, active)
  selected.value = []
  flash(
    `${ids.length} ${ids.length === 1 ? 'produto' : 'produtos'} ${
      active ? 'reativado' : 'pausado'
    }${ids.length === 1 ? '' : 's'}.`,
  )
}

function changePrice(product: Product, event: Event) {
  const input = event.target as HTMLInputElement
  const value = Number(input.value.replace(',', '.'))
  if (!Number.isFinite(value) || value <= 0) {
    input.value = product.price.toFixed(2)
    flash('Informe um preço válido maior que zero.')
    return
  }
  store.updateProduct(product.id, { price: Number(value.toFixed(2)) })
  flash(`Preço de ${product.name} atualizado para ${brl(value)}.`)
}

function changeStock(product: Product, event: Event) {
  const input = event.target as HTMLInputElement
  const value = Math.round(Number(input.value))
  if (!Number.isFinite(value) || value < 0) {
    input.value = String(product.stock)
    flash('Informe uma quantidade válida.')
    return
  }
  store.updateProduct(product.id, { stock: value })
  flash(`Estoque de ${product.name} atualizado para ${value} un.`)
}
</script>

<template>
  <div class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 class="text-xl font-bold text-gray-900">Meus produtos</h2>
        <p class="text-sm text-gray-600">
          {{ store.products.length }} produtos · {{ store.products.filter((p) => p.active).length }} ativos
        </p>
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
      v-if="notice"
      class="rounded-card border border-brand-200 bg-brand-50 px-4 py-3 text-sm font-medium text-brand-800"
    >
      {{ notice }}
    </div>

    <div class="flex flex-wrap items-center gap-3">
      <div class="relative">
        <font-awesome-icon
          :icon="faMagnifyingGlass"
          class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-gray-400"
        />
        <input
          v-model="query"
          type="search"
          aria-label="Buscar produtos"
          placeholder="Buscar produto"
          class="h-10 w-64 rounded-full border border-gray-200 bg-white pl-9 pr-3 text-sm outline-none focus:border-brand-400"
        />
      </div>
      <div class="flex gap-1 overflow-x-auto rounded-full border border-gray-100 bg-white p-1 shadow-soft">
        <button
          v-for="entry in filters"
          :key="entry.id"
          type="button"
          class="flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium"
          :class="filter === entry.id ? 'bg-brand-50 text-brand-800' : 'text-gray-600 hover:bg-gray-50'"
          @click="filter = entry.id"
        >
          {{ entry.label }}
          <span class="text-[10px] font-semibold text-gray-400">{{ countFor(entry.id) }}</span>
        </button>
      </div>
    </div>

    <div
      v-if="selected.length"
      class="flex flex-wrap items-center justify-between gap-3 rounded-card border border-brand-200 bg-brand-50 px-4 py-3 text-sm text-brand-900"
    >
      <p><strong>{{ selected.length }}</strong> selecionado{{ selected.length === 1 ? '' : 's' }}</p>
      <div class="flex flex-wrap gap-2">
        <button
          type="button"
          class="inline-flex h-8 items-center gap-1.5 rounded-full bg-white px-3 text-xs font-semibold text-brand-800 ring-1 ring-brand-200 hover:ring-brand-400"
          @click="setActive(true)"
        >
          <font-awesome-icon :icon="faCirclePlay" /> Ativar
        </button>
        <button
          type="button"
          class="inline-flex h-8 items-center gap-1.5 rounded-full bg-white px-3 text-xs font-semibold text-tomato-700 ring-1 ring-tomato-200 hover:ring-tomato-400"
          @click="setActive(false)"
        >
          <font-awesome-icon :icon="faCirclePause" /> Pausar
        </button>
        <button type="button" class="text-xs font-medium underline" @click="selected = []">Limpar</button>
      </div>
    </div>

    <div v-if="!filtered.length" class="rounded-card border border-dashed border-gray-200 bg-white px-6 py-14 text-center">
      <span class="mx-auto grid h-14 w-14 place-items-center rounded-full bg-brand-50 text-xl text-brand-700">
        <font-awesome-icon :icon="faBoxesStacked" />
      </span>
      <p class="mt-4 font-semibold text-gray-900">Nenhum produto encontrado</p>
      <p class="mx-auto mt-1 max-w-sm text-sm text-gray-600">
        {{
          query
            ? 'Tente outro termo ou limpe os filtros.'
            : filter !== 'todos'
              ? 'Nenhum produto neste filtro. Ajuste para ver outros itens.'
              : 'Cadastre o primeiro produto da sua colheita.'
        }}
      </p>
      <RouterLink
        to="/produtor/produtos/novo"
        class="mt-4 inline-flex h-10 items-center gap-2 rounded-full bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700"
      >
        <font-awesome-icon :icon="faPlus" />
        Cadastrar produto
      </RouterLink>
    </div>

    <div v-else class="card-surface overflow-hidden">
      <div class="hidden items-center gap-3 border-b border-gray-100 bg-gray-50/70 px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wide text-gray-500 md:flex">
        <input
          type="checkbox"
          :checked="allVisibleSelected"
          aria-label="Selecionar todos os produtos visíveis"
          class="h-4 w-4 rounded border-gray-300 text-brand-600"
          @change="toggleAll"
        />
        <span class="flex-1">Produto</span>
        <span class="w-24 text-right">Preço</span>
        <span class="w-20 text-right">Estoque</span>
        <span class="w-20 text-center">Status</span>
        <span class="w-28 text-right">Ações</span>
      </div>

      <ul class="divide-y divide-gray-100">
        <li
          v-for="product in filtered"
          :key="product.id"
          class="px-4 py-4 md:flex md:items-center md:gap-3 md:py-3"
          :class="!product.active ? 'bg-gray-50/60' : ''"
        >
          <div class="flex items-start gap-3 md:min-w-0 md:flex-1 md:items-center">
            <input
              type="checkbox"
              :checked="isSelected(product.id)"
              :aria-label="`Selecionar ${product.name}`"
              class="mt-1 h-4 w-4 shrink-0 rounded border-gray-300 text-brand-600 md:mt-0"
              @change="toggleSelected(product.id)"
            />
            <img :src="product.image" :alt="product.name" class="h-11 w-11 shrink-0 rounded-lg object-cover" />
            <div class="min-w-0 flex-1">
              <p class="truncate text-sm font-semibold text-gray-900">{{ product.name }}</p>
              <p class="text-xs text-gray-500">
                {{ catalog.categoryName(product.category) }} · {{ product.unit }}
                <span v-if="product.organic" class="font-medium text-brand-700">· orgânico</span>
              </p>
              <p v-if="product.stock <= 8" class="mt-0.5 inline-flex items-center gap-1 text-[11px] font-medium text-tomato-700">
                <font-awesome-icon :icon="faTriangleExclamation" class="text-[9px]" />
                Estoque baixo
              </p>
            </div>
          </div>

          <div class="mt-3 flex flex-wrap items-center gap-2 border-t border-gray-100 pt-3 md:mt-0 md:contents md:border-0 md:pt-0">
            <label class="flex items-center gap-1.5 text-xs text-gray-500 md:w-24 md:justify-end">
              <span class="md:hidden">Preço</span>
              <span class="relative">
                <span class="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-[11px] text-gray-400">R$</span>
                <input
                  :value="product.price.toFixed(2)"
                  type="number"
                  min="0.01"
                  step="0.1"
                  :aria-label="`Preço de ${product.name}`"
                  class="h-9 w-24 rounded-md border border-gray-200 pl-6 pr-1 text-right text-xs outline-none focus:border-brand-400 md:h-8 md:w-20"
                  @change="changePrice(product, $event)"
                />
              </span>
            </label>

            <label class="flex items-center gap-1.5 text-xs text-gray-500 md:w-20 md:justify-end">
              <span class="md:hidden">Estoque</span>
              <input
                :value="product.stock"
                type="number"
                min="0"
                step="1"
                :aria-label="`Estoque de ${product.name}`"
                class="h-9 w-20 rounded-md border border-gray-200 px-1 text-right text-xs outline-none focus:border-brand-400 md:h-8 md:w-16"
                @change="changeStock(product, $event)"
              />
            </label>

            <div class="ml-auto md:ml-0 md:w-20 md:text-center">
              <BaseBadge :tone="product.active ? 'success' : 'neutral'">
                {{ product.active ? 'Ativo' : 'Pausado' }}
              </BaseBadge>
            </div>

            <div class="flex w-full items-center justify-end gap-1.5 md:w-28">
              <RouterLink
                :to="`/produtor/produtos/${product.id}/editar`"
                class="inline-flex h-8 items-center gap-1 rounded-full border border-gray-200 px-2.5 text-[11px] font-semibold text-gray-700 hover:border-brand-300"
              >
                <font-awesome-icon :icon="faPen" class="text-[9px]" />
                Editar
              </RouterLink>
              <button
                type="button"
                class="grid h-8 w-8 place-items-center rounded-full border border-gray-200 text-gray-600 hover:border-brand-300 hover:text-brand-700"
                :aria-label="product.active ? `Pausar ${product.name}` : `Ativar ${product.name}`"
                @click="store.toggleProduct(product.id)"
              >
                <font-awesome-icon :icon="product.active ? faCirclePause : faCirclePlay" class="text-xs" />
              </button>
            </div>
          </div>
        </li>
      </ul>
    </div>
  </div>
</template>
