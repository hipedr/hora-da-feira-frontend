<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { faArrowRight, faLeaf, faStore } from '@fortawesome/free-solid-svg-icons'
import type { ProductWithProducer } from '@/types'
import { brl } from '@/services/format'
import { categoryIcon } from '@/services/icons'
import { useCatalogStore } from '@/stores/catalog'

const props = defineProps<{ product: ProductWithProducer }>()
const catalog = useCatalogStore()

const storeLink = computed(() => `/produtores/${props.product.producer.slug}`)
const productLink = computed(() => `/produto/${props.product.slug}`)
</script>

<template>
  <article
    class="group relative flex min-h-[96px] gap-3 overflow-hidden rounded-xl border border-gray-100 bg-white p-2.5 shadow-soft transition duration-200 hover:border-brand-200 hover:shadow-lift"
  >
    <!-- O card inteiro leva para a loja do produtor; o produto tem um atalho próprio. -->
    <RouterLink
      :to="storeLink"
      class="absolute inset-0 z-0 rounded-xl"
      :aria-label="`Ir para a loja de ${product.producer.name}`"
    />

    <div class="relative h-[76px] w-[76px] shrink-0 overflow-hidden rounded-lg bg-gray-100">
      <img
        :src="product.image"
        alt=""
        loading="lazy"
        decoding="async"
        draggable="false"
        class="h-full w-full object-cover transition duration-500 group-hover:scale-105"
      />
      <span
        v-if="product.organic"
        class="absolute left-1 top-1 grid h-5 w-5 place-items-center rounded-full bg-white/95 text-[10px] text-brand-700 shadow-sm"
        aria-hidden="true"
      >
        <font-awesome-icon :icon="faLeaf" />
      </span>
    </div>

    <div class="pointer-events-none relative z-10 flex min-w-0 flex-1 flex-col">
      <p
        class="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-gray-500"
      >
        <font-awesome-icon :icon="categoryIcon(product.category)" class="text-brand-600" />
        {{ catalog.categoryName(product.category) }}
      </p>
      <h3 class="mt-0.5 line-clamp-1 text-sm font-semibold text-gray-900">
        {{ product.name }}
      </h3>
      <p class="line-clamp-1 text-[11px] text-gray-500">
        {{ product.unit }} · {{ product.harvest }}
      </p>

      <div class="mt-auto flex items-center justify-between gap-2 pt-1">
        <span class="text-sm font-bold text-gray-900">{{ brl(product.price) }}</span>
        <RouterLink
          :to="productLink"
          class="pointer-events-auto inline-flex items-center gap-1 rounded-full bg-brand-50 px-2 py-1 text-[11px] font-semibold text-brand-800 transition hover:bg-brand-100"
          :aria-label="`Ver detalhes de ${product.name}`"
        >
          Ver produto
          <font-awesome-icon :icon="faArrowRight" class="text-[9px]" />
        </RouterLink>
      </div>
    </div>

    <span
      class="pointer-events-none absolute right-2 top-2 hidden items-center gap-1 rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-semibold text-brand-800 shadow-sm group-hover:inline-flex"
      aria-hidden="true"
    >
      <font-awesome-icon :icon="faStore" />
      Loja
    </span>
  </article>
</template>
