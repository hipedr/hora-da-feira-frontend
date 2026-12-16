<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { faCheck, faPlus } from '@fortawesome/free-solid-svg-icons'
import type { ProductWithProducer } from '@/types'
import { brl } from '@/services/format'
import { useCartStore } from '@/stores/cart'

const props = defineProps<{ product: ProductWithProducer }>()

const cart = useCartStore()
const added = ref(false)
const productLink = computed(() => `/produto/${props.product.slug}`)

function addToCart() {
  cart.add(props.product.id)
  added.value = true
  window.setTimeout(() => (added.value = false), 1400)
}
</script>

<template>
  <article
    class="group relative flex items-center gap-2.5 overflow-hidden rounded-xl border border-gray-100 bg-white p-2 shadow-soft transition hover:border-brand-200"
  >
    <RouterLink
      :to="productLink"
      class="absolute inset-0 z-0 rounded-xl"
      :aria-label="`Ver ${product.name}`"
    />

    <img
      :src="product.image"
      alt=""
      loading="lazy"
      decoding="async"
      draggable="false"
      class="relative h-12 w-12 shrink-0 rounded-lg bg-gray-100 object-cover"
    />

    <div class="pointer-events-none relative z-10 min-w-0 flex-1">
      <h3 class="line-clamp-1 text-xs font-semibold text-gray-900 group-hover:text-brand-700">
        {{ product.name }}
      </h3>
      <p class="line-clamp-1 text-[10px] text-gray-500">{{ product.producer.name }}</p>
      <p class="mt-0.5 text-sm font-bold leading-tight text-gray-900">
        {{ brl(product.price) }}
        <span class="text-[10px] font-normal text-gray-500">/ {{ product.unit }}</span>
      </p>
    </div>

    <button
      type="button"
      class="pointer-events-auto relative z-10 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-600 text-xs text-white shadow-sm transition hover:bg-brand-700 active:scale-95"
      :aria-label="`Adicionar ${product.name} ao carrinho`"
      @click="addToCart"
    >
      <font-awesome-icon :icon="added ? faCheck : faPlus" />
    </button>
  </article>
</template>
