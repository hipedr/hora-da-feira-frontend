<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import {
  faArrowRight,
  faClockRotateLeft,
  faDatabase,
  faLeaf,
  faLocationCrosshairs,
  faLocationDot,
  faMagnifyingGlass,
  faSliders,
  faXmark,
} from '@fortawesome/free-solid-svg-icons'
import type { ProductWithProducer } from '@/types'
import { useAuthStore } from '@/stores/auth'
import { useCartStore } from '@/stores/cart'
import { useCatalogStore } from '@/stores/catalog'
import { useInsightsStore } from '@/stores/insights'
import { useLocationStore } from '@/stores/location'
import { useOrdersStore } from '@/stores/orders'
import { useProfileStore } from '@/stores/profile'
import { brl } from '@/services/format'
import { categoryIcon } from '@/services/icons'
import {
  rankProducts,
  topCategoryAffinity,
  type RecommendationSignals,
} from '@/services/recommendations'
import BaseButton from '@/components/ui/BaseButton.vue'
import ProductCard from '@/components/marketplace/ProductCard.vue'
import ProducerCard from '@/components/marketplace/ProducerCard.vue'
import ProducerShelf from '@/components/marketplace/ProducerShelf.vue'
import RecentPurchaseCard from '@/components/marketplace/RecentPurchaseCard.vue'

const route = useRoute()
const auth = useAuthStore()
const cart = useCartStore()
const catalog = useCatalogStore()
const insights = useInsightsStore()
const location = useLocationStore()
const orders = useOrdersStore()
const profile = useProfileStore()

const search = ref(String(route.query.q ?? ''))
const selectedCategories = ref<string[]>(
  route.query.categoria ? [String(route.query.categoria)] : [],
)
const organicOnly = ref(false)
const maxPrice = ref(50)
const maxDistance = ref(100)
const sort = ref<'relevance' | 'price-asc' | 'price-desc' | 'rating'>('relevance')
// No desktop os filtros começam abertos; no mobile, recolhidos.
const filtersOpen = ref(window.matchMedia('(min-width: 1024px)').matches)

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

const activeFilterCount = computed(
  () =>
    selectedCategories.value.length +
    (organicOnly.value ? 1 : 0) +
    (maxPrice.value < 50 ? 1 : 0) +
    (maxDistance.value < 100 ? 1 : 0) +
    (search.value.trim() ? 1 : 0),
)

const hasSearch = computed(() => Boolean(search.value.trim()))
const searchTerm = computed(() => search.value.trim())
const maxPriceLabel = computed(() => brl(maxPrice.value))

const recommendationSignals = computed<RecommendationSignals>(() => ({
  ...insights.signals,
  favoriteIds: profile.favorites,
  cartIds: cart.lines.map((line) => line.productId),
}))

const recentProducts = computed<ProductWithProducer[]>(() => {
  if (insights.ready) {
    return insights.recentProductIds
      .map((id) => catalog.allWithProducer.find((product) => product.id === id))
      .filter((product): product is ProductWithProducer => Boolean(product))
      .slice(0, 4)
  }

  const seen = new Set<string>()
  const result: ProductWithProducer[] = []
  for (const order of orders.sorted.slice(0, 5)) {
    for (const item of order.items) {
      if (seen.has(item.productId)) continue
      seen.add(item.productId)
      const product = catalog.allWithProducer.find((entry) => entry.id === item.productId)
      if (product) result.push(product)
      if (result.length === 4) return result
    }
  }
  return result
})

const recommendedProducts = computed(() => {
  const recentIds = new Set(recentProducts.value.map((product) => product.id))
  const pool = catalog.allWithProducer.filter((product) => !profile.isFavorite(product.id))
  return rankProducts(pool, recommendationSignals.value, { exclude: recentIds, limit: 4 })
})

const otherRecommendations = computed(() => {
  const shown = new Set(filtered.value.map((product) => product.id))
  const pool = catalog.allWithProducer.filter((product) => !profile.isFavorite(product.id))
  return rankProducts(pool, recommendationSignals.value, { exclude: shown, limit: 4 })
})

/**
 * Agrupa os resultados por produtor. Cada vitrine mostra de 1 a 3 produtos na
 * horizontal (pelo breakpoint) e até 2 linhas; o restante fica no arrasto.
 */
const producerGroups = computed(() => {
  const groups = new Map<string, ProductWithProducer[]>()
  const firstIndex = new Map<string, number>()

  filtered.value.forEach((product, index) => {
    if (!groups.has(product.producerId)) {
      groups.set(product.producerId, [])
      firstIndex.set(product.producerId, index)
    }
    groups.get(product.producerId)!.push(product)
  })

  const affinity = new Map(insights.producerAffinity.map((row) => [row.producerId, row.score]))
  const list = [...groups.values()].map((products) => {
    const producer = products[0]!.producer
    return {
      producer,
      products: products.slice(0, 9),
      affinity: affinity.get(producer.id) ?? 0,
      firstIndex: firstIndex.get(producer.id) ?? 0,
    }
  })

  if (sort.value === 'relevance') {
    list.sort(
      (a, b) =>
        b.affinity - a.affinity ||
        a.producer.distanceKm - b.producer.distanceKm ||
        b.producer.rating - a.producer.rating,
    )
  } else {
    list.sort((a, b) => a.firstIndex - b.firstIndex)
  }

  return list
})

const topAffinity = computed(() => topCategoryAffinity(recommendationSignals.value))
const topAffinityName = computed(() =>
  topAffinity.value ? catalog.categoryName(topAffinity.value.category) : '',
)

const recommendationBasis = computed(() => {
  if (!insights.ready) {
    return 'Recomendações por avaliação e popularidade na feira.'
  }
  const parts: string[] = []
  if (insights.stats.orders) {
    parts.push(`${insights.stats.orders} ${insights.stats.orders === 1 ? 'pedido' : 'pedidos'}`)
  }
  if (insights.stats.favorites) {
    parts.push(
      `${insights.stats.favorites} ${insights.stats.favorites === 1 ? 'favorito' : 'favoritos'}`,
    )
  }
  if (insights.stats.searches) {
    parts.push(`${insights.stats.searches} ${insights.stats.searches === 1 ? 'busca' : 'buscas'}`)
  }
  if (!parts.length) {
    return 'Seu histórico local ainda está vazio: começamos pelas melhores avaliações.'
  }
  const reason = topAffinityName.value
    ? ` A categoria que mais aparece é ${topAffinityName.value}.`
    : ''
  return `Calculado com ${parts.join(' · ')} salvos no SQLite deste aparelho.${reason}`
})

const nearbyProducers = computed(() =>
  [...catalog.allProducers]
    .sort((a, b) => a.distanceKm - b.distanceKm || b.rating - a.rating)
    .slice(0, 4),
)

let searchTimer: number | undefined

watch(
  () => [search.value, filtered.value.length] as const,
  ([term, count]) => {
    if (searchTimer !== undefined) window.clearTimeout(searchTimer)
    const value = term.trim()
    if (value.length < 2) return
    searchTimer = window.setTimeout(() => insights.trackSearch(value, count), 900)
  },
)

onBeforeUnmount(() => {
  if (searchTimer !== undefined) window.clearTimeout(searchTimer)
})

const locationMessage = computed(() => {
  if (location.error) return location.error
  if (location.locating) return 'Buscando sua localização…'
  if (location.isDevice) return `Localização atual definida: perto de ${location.selected.label}.`
  return ''
})

function resetFilters() {
  search.value = ''
  selectedCategories.value = []
  organicOnly.value = false
  maxPrice.value = 50
  maxDistance.value = 100
  sort.value = 'relevance'
}

function changeLocation(event: Event) {
  location.select((event.target as HTMLSelectElement).value)
}

async function useCurrentLocation() {
  await location.detect()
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
            class="inline-flex h-10 items-center gap-2 rounded-full border border-gray-200 bg-white px-4 text-sm font-semibold text-gray-700 transition hover:border-brand-300 hover:text-brand-800"
            :aria-expanded="filtersOpen"
            aria-controls="filtros-mercado"
            @click="filtersOpen = !filtersOpen"
          >
            <font-awesome-icon :icon="filtersOpen ? faXmark : faSliders" />
            {{ filtersOpen ? 'Ocultar filtros' : 'Filtros' }}
            <span
              v-if="activeFilterCount"
              class="grid h-5 min-w-5 place-items-center rounded-full bg-brand-600 px-1 text-[10px] font-bold text-white"
              :aria-label="`${activeFilterCount} ${activeFilterCount === 1 ? 'filtro ativo' : 'filtros ativos'}`"
            >
              {{ activeFilterCount }}
            </span>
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

      <!-- Localização -->
      <div class="mt-5 rounded-card border border-gray-100 bg-white p-4 shadow-soft">
        <div class="flex flex-col gap-3 sm:flex-row sm:items-center">
          <span class="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700">
            <font-awesome-icon :icon="faLocationDot" />
          </span>
          <div class="min-w-0 flex-1">
            <p class="text-[11px] font-semibold uppercase tracking-wide text-gray-500">Entregar em</p>
            <p class="truncate text-sm font-bold text-gray-900">{{ location.label }}</p>
            <p class="truncate text-xs text-gray-500">{{ location.detail }}</p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <label for="localizacao" class="sr-only">Escolher bairro de entrega</label>
            <select
              id="localizacao"
              :value="location.selectedId"
              class="h-10 rounded-xl border border-gray-200 bg-white px-3 text-sm font-medium text-gray-800"
              @change="changeLocation"
            >
              <option v-for="option in location.options" :key="option.id" :value="option.id">
                {{ option.label }}
              </option>
            </select>
            <button
              type="button"
              class="inline-flex h-10 items-center gap-2 rounded-full border border-brand-200 px-3 text-xs font-semibold text-brand-800 transition hover:bg-brand-50 disabled:cursor-wait disabled:opacity-70"
              :disabled="location.locating"
              @click="useCurrentLocation"
            >
              <font-awesome-icon
                :icon="faLocationCrosshairs"
                :class="location.locating ? 'animate-spin' : ''"
              />
              {{ location.locating ? 'Localizando…' : 'Usar minha localização' }}
            </button>
          </div>
        </div>
        <p
          v-if="locationMessage"
          class="mt-2 text-xs"
          :class="location.error ? 'text-tomato-700' : 'text-gray-500'"
          :role="location.error ? 'alert' : 'status'"
          aria-live="polite"
        >
          {{ locationMessage }}
        </p>
      </div>

      <!-- Compras recentes -->
      <section v-if="auth.isLoggedIn" class="mt-5" aria-labelledby="compras-recentes">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <h2
              id="compras-recentes"
              class="flex items-center gap-1.5 text-sm font-bold text-gray-900"
            >
              <font-awesome-icon :icon="faClockRotateLeft" class="text-brand-600" />
              Compras recentes
            </h2>
            <p class="text-xs text-gray-500">
              {{
                recentProducts.length
                  ? 'Repita um item do seu último pedido em um clique.'
                  : 'Seu histórico aparece aqui depois da primeira compra.'
              }}
            </p>
          </div>
          <RouterLink
            to="/conta"
            class="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:text-brand-900"
          >
            Ver meus pedidos
            <font-awesome-icon :icon="faArrowRight" class="text-[10px]" />
          </RouterLink>
        </div>

        <div v-if="recentProducts.length" class="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
          <RecentPurchaseCard
            v-for="product in recentProducts"
            :key="product.id"
            :product="product"
          />
        </div>
        <RouterLink
          v-else
          to="/cestas"
          class="mt-3 flex items-center justify-between gap-3 rounded-xl border border-dashed border-gray-200 bg-white p-3 transition hover:border-brand-300"
        >
          <span class="flex items-center gap-2.5">
            <span class="grid h-8 w-8 place-items-center rounded-full bg-brand-50 text-sm text-brand-700">
              <font-awesome-icon :icon="faLeaf" />
            </span>
            <span>
              <span class="block text-xs font-semibold text-gray-900">Comece por uma cesta pronta</span>
              <span class="block text-[11px] text-gray-500">O melhor da colheita da semana, sem escolher item por item.</span>
            </span>
          </span>
          <font-awesome-icon :icon="faArrowRight" class="text-sm text-brand-600" />
        </RouterLink>
      </section>

      <div
        class="mt-8 grid gap-6"
        :class="filtersOpen ? 'lg:grid-cols-[260px_1fr]' : 'lg:grid-cols-1'"
      >
        <!-- Filtros -->
        <aside id="filtros-mercado" :class="filtersOpen ? 'block' : 'hidden'">
          <div class="max-w-md lg:sticky lg:top-24 lg:max-w-none">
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

        <!-- Resultados: uma vitrine por produtor -->
        <div>
          <div v-if="filtered.length">
            <div class="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2
                  id="descobertas-mercado"
                  class="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl"
                >
                  {{ hasFilters ? 'Resultados por produtor' : 'Descobertas do mercado' }}
                </h2>
                <p class="mt-1 max-w-xl text-sm text-gray-600">
                  {{ filtered.length }}
                  {{ filtered.length === 1 ? 'produto' : 'produtos' }} de
                  {{ producerGroups.length }}
                  {{ producerGroups.length === 1 ? 'produtor' : 'produtores' }}. Arraste cada
                  vitrine para o lado e desça para conhecer mais produtores.
                </p>
              </div>
              <p
                class="inline-flex items-start gap-1.5 rounded-full border border-gray-200 bg-white px-3 py-1.5 text-[11px] text-gray-600"
              >
                <font-awesome-icon :icon="faDatabase" class="mt-0.5 text-brand-600" />
                <span>{{ recommendationBasis }}</span>
              </p>
            </div>

            <div class="mt-4 space-y-3">
              <ProducerShelf
                v-for="group in producerGroups"
                :key="group.producer.id"
                :producer="group.producer"
                :products="group.products"
              />
            </div>
          </div>

          <template v-else>
            <div class="rounded-card border border-dashed border-gray-200 bg-white px-6 py-14 text-center">
              <span class="mx-auto grid h-14 w-14 place-items-center rounded-full bg-brand-50 text-xl text-brand-700">
                <font-awesome-icon :icon="faMagnifyingGlass" />
              </span>
              <h2 class="mt-4 text-lg font-semibold text-gray-900">
                {{
                  hasSearch
                    ? `Nenhum resultado para “${searchTerm}”`
                    : 'Nenhum produto com esses filtros'
                }}
              </h2>
              <p class="mx-auto mt-1 max-w-md text-sm text-gray-600">
                {{
                  hasSearch
                    ? 'Tente outro nome ou remova os filtros. Enquanto isso, separamos produtos parecidos com o que você procura.'
                    : 'Tente ampliar a distância ou limpar os filtros para ver mais produtores.'
                }}
              </p>
              <div class="mt-5 flex flex-wrap justify-center gap-2">
                <BaseButton variant="secondary" @click="resetFilters">Limpar busca e filtros</BaseButton>
                <RouterLink
                  to="/cestas"
                  class="inline-flex h-11 items-center justify-center rounded-full border border-gray-200 px-5 text-sm font-semibold text-gray-700 transition hover:border-brand-300"
                >
                  Ver cestas semanais
                </RouterLink>
              </div>
            </div>

            <section class="mt-6" aria-labelledby="recomendados-sem-resultado">
              <div class="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h3 id="recomendados-sem-resultado" class="text-sm font-bold text-gray-900">
                    Produtos recomendados
                  </h3>
                  <p class="mt-0.5 text-xs text-gray-500">
                    {{ recommendationBasis }}
                  </p>
                </div>
                <RouterLink
                  to="/mercado"
                  class="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:text-brand-900"
                >
                  Ver mercado completo
                  <font-awesome-icon :icon="faArrowRight" class="text-[10px]" />
                </RouterLink>
              </div>
              <div class="mt-3 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                <ProductCard
                  v-for="product in recommendedProducts"
                  :key="product.id"
                  :product="product"
                />
              </div>
            </section>
          </template>
        </div>
      </div>

      <!-- Produtores -->
      <section class="mt-12" aria-labelledby="produtores-mercado">
        <div class="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="produtores-mercado" class="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
              Produtores perto de você
            </h2>
            <p class="mt-1 text-sm text-gray-600">
              Visite a loja de cada produtor e veja tudo o que está sendo colhido agora.
            </p>
          </div>
          <span class="text-xs font-medium text-gray-500">
            Ordenados pela distância até {{ location.selected.label }}
          </span>
        </div>
        <div class="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <ProducerCard
            v-for="producer in nearbyProducers"
            :key="producer.id"
            :producer="producer"
          />
        </div>
      </section>

      <!-- Outras recomendações -->
      <section v-if="filtered.length" class="mt-12" aria-labelledby="outras-recomendacoes">
        <div class="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="outras-recomendacoes" class="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
              Outras recomendações
            </h2>
            <p class="mt-1 text-sm text-gray-600">
              {{ recommendationBasis }}
            </p>
          </div>
          <RouterLink
            to="/cestas"
            class="inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:text-brand-900"
          >
            Conhecer as cestas
            <font-awesome-icon :icon="faArrowRight" class="text-xs" />
          </RouterLink>
        </div>
        <div class="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <ProductCard
            v-for="product in otherRecommendations"
            :key="product.id"
            :product="product"
          />
        </div>
      </section>
    </div>
  </div>
</template>
