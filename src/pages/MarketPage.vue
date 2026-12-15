<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { faLeaf, faMagnifyingGlass, faSliders, faXmark } from '@fortawesome/free-solid-svg-icons'
import { useCatalogStore } from '@/stores/catalog'
import { brl } from '@/services/format'
import { categoryIcon } from '@/services/icons'
import BaseButton from '@/components/ui/BaseButton.vue'
import ProductCard from '@/components/marketplace/ProductCard.vue'

const route = useRoute()
const catalog = useCatalogStore()

const search = ref(String(route.query.q ?? ''))
const selectedCategories = ref<string[]>(
  route.query.categoria ? [String(route.query.categoria)] : [],
)
const organicOnly = ref(false)
const maxPrice = ref(50)
const maxDistance = ref(100)
const sort = ref<'relevance' | 'price-asc' | 'price-desc' | 'rating'>('relevance')
const filtersOpen = ref(false)

watch(
  () => route.query,
  (query) => {
    search.value = String(query.q ?? '')
    selectedCategories.value = query.categoria ? [String(query.categoria)] : []
  },
)

function toggleCategory(slug: string) {
  selectedCategories.value = selectedCategories.value.includes(slug)
    ? selectedCategories.value.filter((item) => item !== slug)
    : [...selectedCategories.value, slug]
}

function normalize(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
}

const filtered = computed(() => {
  const term = normalize(search.value.trim())
  const list = catalog.allWithProducer.filter((product) => {
    const matchesTerm =
      !term ||
      normalize(product.name).includes(term) ||
      normalize(product.producer.name).includes(term) ||
      normalize(product.description).includes(term)
    const matchesCategory =
      selectedCategories.value.length === 0 || selectedCategories.value.includes(product.category)
    const matchesOrganic = !organicOnly.value || product.organic
    const matchesPrice = product.price <= maxPrice.value
    const matchesDistance = product.producer.distanceKm <= maxDistance.value
    return matchesTerm && matchesCategory && matchesOrganic && matchesPrice && matchesDistance
  })

  switch (sort.value) {
    case 'price-asc':
      return [...list].sort((a, b) => a.price - b.price)
    case 'price-desc':
      return [...list].sort((a, b) => b.price - a.price)
    case 'rating':
      return [...list].sort((a, b) => b.rating - a.rating)
    default:
      return [...list].sort((a, b) => b.reviewCount - a.reviewCount)
  }
})

const hasFilters = computed(
  () =>
    Boolean(search.value.trim()) ||
    selectedCategories.value.length > 0 ||
    organicOnly.value ||
    maxPrice.value < 50 ||
    maxDistance.value < 100,
)

const maxPriceLabel = computed(() => brl(maxPrice.value))

function resetFilters() {
  search.value = ''
  selectedCategories.value = []
  organicOnly.value = false
  maxPrice.value = 50
  maxDistance.value = 100
  sort.value = 'relevance'
}
</script>

<template>
  <div class="bg-gray-50/60">
    <div class="container-page py-8 lg:py-10">
      <nav class="text-xs text-gray-500" aria-label="Trilha de navegação">
        <RouterLink to="/" class="hover:text-brand-700">Início</RouterLink>
        <span class="mx-1.5">/</span>
        <span class="text-gray-700">Mercado</span>
      </nav>

      <div class="mt-3 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 class="text-3xl font-extrabold tracking-tight text-gray-900">Mercado</h1>
          <p class="mt-1 text-sm text-gray-600">
            {{ filtered.length }} {{ filtered.length === 1 ? 'produto' : 'produtos' }} de produtores locais
          </p>
        </div>
        <div class="flex items-center gap-2">
          <button
            type="button"
            class="inline-flex h-10 items-center gap-2 rounded-full border border-gray-200 bg-white px-4 text-sm font-semibold text-gray-700 lg:hidden"
            :aria-expanded="filtersOpen"
            aria-controls="filtros-mercado"
            @click="filtersOpen = !filtersOpen"
          >
            <font-awesome-icon :icon="filtersOpen ? faXmark : faSliders" />
            Filtros
          </button>
          <label class="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-2 text-sm">
            <span class="sr-only sm:not-sr-only sm:text-gray-500">Ordenar por</span>
            <select v-model="sort" class="bg-transparent text-sm font-medium text-gray-800">
              <option value="relevance">Mais relevantes</option>
              <option value="rating">Melhor avaliados</option>
              <option value="price-asc">Menor preço</option>
              <option value="price-desc">Maior preço</option>
            </select>
          </label>
        </div>
      </div>

      <div class="mt-6 grid gap-6 lg:grid-cols-[260px_1fr]">
        <!-- Filtros -->
        <aside id="filtros-mercado" :class="filtersOpen ? 'block' : 'hidden lg:block'">
          <div class="lg:sticky lg:top-24">
            <div class="rounded-card border border-gray-100 bg-white p-5 shadow-soft">
              <div class="flex items-center justify-between">
                <h2 class="text-sm font-bold text-gray-900">Filtros</h2>
                <button
                  v-if="hasFilters"
                  class="text-xs font-medium text-brand-700 hover:underline"
                  @click="resetFilters"
                >
                  Limpar
                </button>
              </div>

              <label class="mt-4 flex items-center gap-2 rounded-full border border-gray-200 bg-gray-50 px-3 py-2 focus-within:border-brand-400 focus-within:bg-white">
                <font-awesome-icon :icon="faMagnifyingGlass" class="text-xs text-gray-400" />
                <input
                  v-model="search"
                  type="search"
                  placeholder="Buscar produto"
                  aria-label="Buscar produto"
                  class="w-full bg-transparent text-sm"
                />
              </label>

              <fieldset class="mt-5">
                <legend class="text-xs font-semibold uppercase tracking-wide text-gray-500">Categorias</legend>
                <div class="mt-2 space-y-1">
                  <label
                    v-for="category in catalog.allCategories"
                    :key="category.slug"
                    class="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-gray-700 hover:bg-brand-50"
                  >
                    <input
                      type="checkbox"
                      :checked="selectedCategories.includes(category.slug)"
                      class="h-4 w-4 rounded border-gray-300 text-brand-600 accent-brand-600"
                      @change="toggleCategory(category.slug)"
                    />
                    <font-awesome-icon :icon="categoryIcon(category.slug)" class="w-4 text-brand-600" />
                    {{ category.name }}
                  </label>
                </div>
              </fieldset>

              <div class="mt-5 border-t border-gray-100 pt-4">
                <label class="flex cursor-pointer items-center justify-between gap-3 text-sm font-medium text-gray-700">
                  <span class="inline-flex items-center gap-2">
                    <font-awesome-icon :icon="faLeaf" class="text-brand-600" />
                    Apenas orgânicos
                  </span>
                  <input
                    v-model="organicOnly"
                    type="checkbox"
                    class="h-4 w-4 rounded border-gray-300 accent-brand-600"
                  />
                </label>
              </div>

              <div class="mt-5 border-t border-gray-100 pt-4">
                <label for="preco" class="flex items-center justify-between text-sm font-medium text-gray-700">
                  Preço máximo
                  <span class="text-brand-700">{{ maxPriceLabel }}</span>
                </label>
                <input
                  id="preco"
                  v-model.number="maxPrice"
                  type="range"
                  min="5"
                  max="50"
                  step="1"
                  class="mt-2 w-full accent-brand-600"
                />
              </div>

              <div class="mt-4 border-t border-gray-100 pt-4">
                <label for="distancia" class="text-sm font-medium text-gray-700">Distância do produtor</label>
                <select
                  id="distancia"
                  v-model.number="maxDistance"
                  class="mt-2 w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm focus:border-brand-400"
                >
                  <option :value="10">Até 10 km</option>
                  <option :value="25">Até 25 km</option>
                  <option :value="50">Até 50 km</option>
                  <option :value="100">Qualquer distância</option>
                </select>
              </div>
            </div>
          </div>
        </aside>

        <!-- Resultados -->
        <div>
          <div v-if="filtered.length" class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <ProductCard v-for="product in filtered" :key="product.id" :product="product" />
          </div>

          <div v-else class="rounded-card border border-dashed border-gray-200 bg-white px-6 py-16 text-center">
            <span class="mx-auto grid h-14 w-14 place-items-center rounded-full bg-brand-50 text-xl text-brand-700">
              <font-awesome-icon :icon="faMagnifyingGlass" />
            </span>
            <h2 class="mt-4 text-lg font-semibold text-gray-900">Nada por aqui ainda</h2>
            <p class="mx-auto mt-1 max-w-sm text-sm text-gray-600">
              Não encontramos produtos com esses filtros. Tente ampliar a distância ou limpar a busca.
            </p>
            <BaseButton class="mt-5" variant="secondary" @click="resetFilters">Limpar filtros</BaseButton>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
