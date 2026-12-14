<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { faCheck, faHeart, faLeaf, faPlus } from '@fortawesome/free-solid-svg-icons'
import { faHeart as faHeartRegular } from '@fortawesome/free-regular-svg-icons'
import type { ProductWithProducer } from '@/types'
import { brl } from '@/services/format'
import { categoryIcon } from '@/services/icons'
import { useAuthStore } from '@/stores/auth'
import { useCartStore } from '@/stores/cart'
import { useCatalogStore } from '@/stores/catalog'
import { useProfileStore } from '@/stores/profile'
import BaseBadge from '@/components/ui/BaseBadge.vue'
import StarRating from '@/components/ui/StarRating.vue'

const props = defineProps<{ product: ProductWithProducer }>()

const router = useRouter()
const auth = useAuthStore()
const cart = useCartStore()
const catalog = useCatalogStore()
const profile = useProfileStore()
const added = ref(false)

const saved = computed(() => profile.isFavorite(props.product.id))

function toggleFavorite() {
  if (!auth.isLoggedIn) {
    router.push({ name: 'entrar', query: { redirect: `/produto/${props.product.slug}` } })
    return
  }
  profile.toggleFavorite(props.product.id)
}

function addToCart() {
  cart.add(props.product.id)
  added.value = true
  window.setTimeout(() => (added.value = false), 1400)
}
</script>

<template>
  <article
    class="group relative flex flex-col overflow-hidden rounded-card border border-gray-100 bg-white shadow-soft transition duration-200 hover:-translate-y-0.5 hover:shadow-lift"
  >
    <RouterLink
      :to="`/produto/${product.slug}`"
      class="relative block aspect-4/3 overflow-hidden bg-gray-100"
      :aria-label="`Ver ${product.name}`"
    >
      <img
        :src="product.image"
        :alt="product.name"
        loading="lazy"
        decoding="async"
        class="h-full w-full object-cover transition duration-500 group-hover:scale-105"
      />
      <div class="absolute inset-x-0 top-0 flex items-start justify-between p-3">
        <BaseBadge v-if="product.organic" tone="brand" class="bg-white/95 shadow-sm ring-0">
          <font-awesome-icon :icon="faLeaf" />
          Orgânico
        </BaseBadge>
        <span v-else />
        <button
          type="button"
          class="grid h-9 w-9 place-items-center rounded-full bg-white/95 text-gray-500 shadow-sm transition hover:text-tomato-500"
          :aria-pressed="saved"
          :aria-label="saved ? 'Remover dos favoritos' : 'Salvar nos favoritos'"
          @click.prevent="toggleFavorite"
        >
          <font-awesome-icon :icon="saved ? faHeart : faHeartRegular" :class="saved ? 'text-tomato-500' : ''" />
        </button>
      </div>
    </RouterLink>

    <div class="flex flex-1 flex-col gap-1.5 p-4">
      <div class="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-gray-500">
        <font-awesome-icon :icon="categoryIcon(product.category)" class="text-brand-600" />
        {{ catalog.categoryName(product.category) }}
      </div>

      <RouterLink
        :to="`/produto/${product.slug}`"
        class="line-clamp-1 font-semibold text-gray-900 transition-colors hover:text-brand-700"
      >
        {{ product.name }}
      </RouterLink>

      <p class="line-clamp-1 text-xs text-gray-500">
        {{ product.producer.name }} · {{ product.producer.city }}
      </p>

      <StarRating :rating="product.rating" :count="product.reviewCount" />

      <div class="mt-auto flex items-end justify-between gap-2 pt-2">
        <p class="leading-tight">
          <span class="text-lg font-bold text-gray-900">{{ brl(product.price) }}</span>
          <span class="block text-[11px] text-gray-500">por {{ product.unit }}</span>
        </p>
        <button
          type="button"
          class="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-600 text-white shadow-sm transition hover:bg-brand-700 active:scale-95"
          :aria-label="`Adicionar ${product.name} ao carrinho`"
          @click="addToCart"
        >
          <font-awesome-icon :icon="added ? faCheck : faPlus" />
        </button>
      </div>
    </div>
  </article>
</template>
