<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import {
  faCalendarCheck,
  faCheck,
  faCircleCheck,
  faHeart,
  faLeaf,
  faLocationDot,
  faMinus,
  faPlus,
  faSeedling,
  faShieldHalved,
  faStore,
  faTruckFast,
} from '@fortawesome/free-solid-svg-icons'
import { faHeart as faHeartRegular } from '@fortawesome/free-regular-svg-icons'
import { useAuthStore } from '@/stores/auth'
import { useCatalogStore } from '@/stores/catalog'
import { useCartStore } from '@/stores/cart'
import { useProfileStore } from '@/stores/profile'
import { useInsightsStore } from '@/stores/insights'
import { brl } from '@/services/format'
import { categoryIcon } from '@/services/icons'
import BaseBadge from '@/components/ui/BaseBadge.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import StarRating from '@/components/ui/StarRating.vue'
import ProductCard from '@/components/marketplace/ProductCard.vue'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const catalog = useCatalogStore()
const cart = useCartStore()
const profile = useProfileStore()
const insights = useInsightsStore()

const product = computed(() => catalog.productBySlug(String(route.params.slug)))
const producer = computed(() => (product.value ? catalog.producerById(product.value.producerId) : undefined))
const related = computed(() => (product.value ? catalog.relatedProducts(product.value).map(catalog.withProducer) : []))
const saved = computed(() => (product.value ? profile.isFavorite(product.value.id) : false))

watch(
  () => product.value?.id,
  () => {
    if (product.value) insights.trackView(product.value)
  },
  { immediate: true },
)

function toggleFavorite() {
  if (!product.value) return
  if (!auth.isLoggedIn) {
    router.push({ name: 'entrar', query: { redirect: route.fullPath } })
    return
  }
  profile.toggleFavorite(product.value.id)
}

const quantity = ref(1)
const added = ref(false)

function addToCart() {
  if (!product.value) return
  cart.add(product.value.id, quantity.value)
  added.value = true
  window.setTimeout(() => (added.value = false), 2500)
}
</script>

<template>
  <div v-if="product && producer" class="container-page py-8">
    <nav class="text-xs text-gray-500" aria-label="Trilha de navegação">
      <RouterLink to="/" class="hover:text-brand-700">Início</RouterLink>
      <span class="mx-1.5">/</span>
      <RouterLink to="/mercado" class="hover:text-brand-700">Mercado</RouterLink>
      <span class="mx-1.5">/</span>
      <RouterLink
        :to="{ name: 'mercado', query: { categoria: product.category } }"
        class="hover:text-brand-700"
      >
        {{ catalog.categoryName(product.category) }}
      </RouterLink>
      <span class="mx-1.5">/</span>
      <span class="text-gray-700">{{ product.name }}</span>
    </nav>

    <div class="mt-5 grid gap-8 lg:grid-cols-2">
      <div>
        <div class="relative overflow-hidden rounded-[1.75rem] border border-gray-100 bg-gray-100 shadow-soft">
          <img
            :src="product.image"
            :alt="product.name"
            class="aspect-4/3 w-full object-cover"
          />
          <div class="absolute left-4 top-4 flex flex-wrap gap-2">
            <BaseBadge v-if="product.organic" tone="brand" class="bg-white/95 shadow-sm ring-0">
              <font-awesome-icon :icon="faLeaf" />
              Orgânico
            </BaseBadge>
            <BaseBadge tone="neutral" class="bg-white/95 shadow-sm text-gray-700">
              {{ product.harvest }}
            </BaseBadge>
          </div>
          <button
            type="button"
            class="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-white/95 text-gray-500 shadow-sm transition hover:text-tomato-500"
            :aria-pressed="saved"
            :aria-label="saved ? 'Remover dos favoritos' : 'Salvar nos favoritos'"
            @click="toggleFavorite"
          >
            <font-awesome-icon :icon="saved ? faHeart : faHeartRegular" :class="saved ? 'text-tomato-500' : ''" />
          </button>
        </div>

        <div class="mt-4 grid grid-cols-3 gap-3">
          <div class="rounded-card border border-gray-100 bg-white p-3 text-center shadow-soft">
            <font-awesome-icon :icon="faTruckFast" class="text-brand-600" />
            <p class="mt-1 text-xs font-semibold text-gray-900">Entrega hoje</p>
            <p class="text-[11px] text-gray-500">se pedir até 11h</p>
          </div>
          <div class="rounded-card border border-gray-100 bg-white p-3 text-center shadow-soft">
            <font-awesome-icon :icon="faStore" class="text-brand-600" />
            <p class="mt-1 text-xs font-semibold text-gray-900">Retirada grátis</p>
            <p class="text-[11px] text-gray-500">na fazenda</p>
          </div>
          <div class="rounded-card border border-gray-100 bg-white p-3 text-center shadow-soft">
            <font-awesome-icon :icon="faShieldHalved" class="text-brand-600" />
            <p class="mt-1 text-xs font-semibold text-gray-900">Frescor garantido</p>
            <p class="text-[11px] text-gray-500">ou seu dinheiro de volta</p>
          </div>
        </div>
      </div>

      <div>
        <div class="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-brand-700">
          <font-awesome-icon :icon="categoryIcon(product.category)" />
          {{ catalog.categoryName(product.category) }}
        </div>

        <h1 class="mt-2 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
          {{ product.name }}
        </h1>

        <div class="mt-2 flex flex-wrap items-center gap-3">
          <StarRating :rating="product.rating" :count="product.reviewCount" size="md" />
          <span class="text-xs text-gray-400">·</span>
          <span class="inline-flex items-center gap-1 text-xs text-gray-600">
            <font-awesome-icon :icon="faLocationDot" />
            {{ producer.city }}, {{ producer.distanceKm }} km
          </span>
        </div>

        <RouterLink
          :to="`/produtores/${producer.slug}`"
          class="mt-5 flex items-center gap-3 rounded-card border border-gray-100 bg-white p-3 shadow-soft transition hover:border-brand-200"
        >
          <img :src="producer.avatar" :alt="producer.owner" class="h-11 w-11 rounded-full object-cover" />
          <div class="min-w-0">
            <p class="flex items-center gap-1 truncate text-sm font-semibold text-gray-900">
              {{ producer.name }}
              <font-awesome-icon
                v-if="producer.verified"
                :icon="faCircleCheck"
                class="text-xs text-brand-600"
              />
            </p>
            <p class="truncate text-xs text-gray-500">
              por {{ producer.owner }} · desde {{ producer.since }}
            </p>
          </div>
          <span class="ml-auto text-xs font-semibold text-brand-700">Ver perfil</span>
        </RouterLink>

        <div class="mt-6 rounded-card border border-brand-100 bg-brand-50/60 p-5">
          <div class="flex items-end gap-2">
            <p class="text-3xl font-extrabold tracking-tight text-gray-900">{{ brl(product.price) }}</p>
            <p class="pb-1 text-sm text-gray-600">/ {{ product.unit }}</p>
          </div>
          <p class="mt-1 text-xs text-gray-600">
            {{ product.stock }} disponíveis · {{ product.harvest.toLowerCase() }}
          </p>

          <div class="mt-4 flex flex-wrap items-center gap-3">
            <div class="flex items-center rounded-full border border-gray-200 bg-white">
              <button
                type="button"
                class="grid h-10 w-10 place-items-center rounded-full text-gray-600 hover:bg-gray-50"
                aria-label="Diminuir quantidade"
                @click="quantity = Math.max(1, quantity - 1)"
              >
                <font-awesome-icon :icon="faMinus" class="text-xs" />
              </button>
              <span class="w-8 text-center text-sm font-semibold">{{ quantity }}</span>
              <button
                type="button"
                class="grid h-10 w-10 place-items-center rounded-full text-gray-600 hover:bg-gray-50"
                aria-label="Aumentar quantidade"
                @click="quantity = Math.min(product.stock, quantity + 1)"
              >
                <font-awesome-icon :icon="faPlus" class="text-xs" />
              </button>
            </div>

            <BaseButton size="lg" class="flex-1" @click="addToCart">
              <font-awesome-icon :icon="added ? faCheck : faPlus" />
              {{ added ? 'Adicionado ao carrinho' : 'Adicionar ao carrinho' }}
            </BaseButton>
          </div>

          <RouterLink
            v-if="added"
            to="/carrinho"
            class="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-brand-800 hover:underline"
          >
            Ver carrinho e finalizar
          </RouterLink>
        </div>

        <p class="mt-5 text-sm leading-relaxed text-gray-600">{{ product.description }}</p>

        <div class="mt-4 flex flex-wrap gap-2">
          <BaseBadge v-for="tag in product.tags" :key="tag" tone="neutral">{{ tag }}</BaseBadge>
          <BaseBadge v-if="product.organic" tone="brand">
            <font-awesome-icon :icon="faSeedling" />
            Certificado orgânico
          </BaseBadge>
        </div>

        <dl class="mt-6 grid gap-3 border-t border-gray-100 pt-5 text-sm sm:grid-cols-2">
          <div class="flex items-start gap-2">
            <font-awesome-icon :icon="faCalendarCheck" class="mt-0.5 text-brand-600" />
            <div>
              <dt class="font-medium text-gray-900">Colheita</dt>
              <dd class="text-xs text-gray-600">Colhido na semana da entrega</dd>
            </div>
          </div>
          <div class="flex items-start gap-2">
            <font-awesome-icon :icon="faTruckFast" class="mt-0.5 text-brand-600" />
            <div>
              <dt class="font-medium text-gray-900">Entrega</dt>
              <dd class="text-xs text-gray-600">
                {{ brl(producer.deliveryFee) }} · raio de {{ producer.deliveryRadiusKm }} km
              </dd>
            </div>
          </div>
        </dl>
      </div>
    </div>

    <!-- Produtor -->
    <section class="mt-12 overflow-hidden rounded-[1.75rem] border border-gray-100 bg-white shadow-soft">
      <div class="grid md:grid-cols-[280px_1fr]">
        <img :src="producer.cover" :alt="producer.name" class="h-48 w-full object-cover md:h-full" />
        <div class="p-6">
          <p class="text-xs font-semibold uppercase tracking-wide text-brand-700">Direto do produtor</p>
          <h2 class="mt-1 text-xl font-bold text-gray-900">{{ producer.name }}</h2>
          <p class="mt-2 text-sm leading-relaxed text-gray-600">{{ producer.story }}</p>
          <div class="mt-3 flex flex-wrap gap-2">
            <BaseBadge v-for="cert in producer.certifications" :key="cert" tone="brand">{{ cert }}</BaseBadge>
            <BaseBadge v-if="producer.pickup" tone="neutral">Retirada na fazenda</BaseBadge>
          </div>
          <RouterLink
            :to="`/produtores/${producer.slug}`"
            class="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:underline"
          >
            Conhecer a história e os produtos
          </RouterLink>
        </div>
      </div>
    </section>

    <!-- Relacionados -->
    <section v-if="related.length" class="mt-12">
      <h2 class="text-xl font-bold tracking-tight text-gray-900">Combina com este produto</h2>
      <div class="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <ProductCard v-for="item in related" :key="item.id" :product="item" />
      </div>
    </section>
  </div>

  <div v-else class="container-page py-20 text-center">
    <h1 class="text-2xl font-bold text-gray-900">Produto não encontrado</h1>
    <p class="mt-2 text-sm text-gray-600">Ele pode ter saído da safra. Veja o que está fresco hoje.</p>
    <RouterLink
      to="/mercado"
      class="mt-5 inline-flex h-11 items-center rounded-full bg-brand-600 px-6 text-sm font-semibold text-white hover:bg-brand-700"
    >
      Ir para o mercado
    </RouterLink>
  </div>
</template>
