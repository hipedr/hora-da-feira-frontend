<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import {
  faArrowRight,
  faChevronLeft,
  faChevronRight,
  faCircleCheck,
  faLocationDot,
  faStore,
} from '@fortawesome/free-solid-svg-icons'
import type { ProductWithProducer, Producer } from '@/types'
import StarRating from '@/components/ui/StarRating.vue'
import DiscoveryProductCard from './DiscoveryProductCard.vue'

const props = defineProps<{
  producer: Producer
  products: ProductWithProducer[]
}>()

const scroller = ref<HTMLElement | null>(null)
const canPrevious = ref(false)
const canNext = ref(false)
const overflowing = ref(false)

let dragging = false
let dragged = false
let suppressClick = false
let startX = 0
let startScroll = 0

function updateArrows() {
  const element = scroller.value
  if (!element) return
  canPrevious.value = element.scrollLeft > 4
  canNext.value = element.scrollLeft + element.clientWidth < element.scrollWidth - 4
  overflowing.value = canPrevious.value || canNext.value
}

function scrollByPage(direction: -1 | 1) {
  const element = scroller.value
  if (!element) return
  element.scrollBy({
    left: direction * Math.max(260, element.clientWidth * 0.9),
    behavior: 'smooth',
  })
}

function onPointerDown(event: PointerEvent) {
  if (event.pointerType !== 'mouse' || event.button !== 0) return
  const element = scroller.value
  if (!element) return
  dragging = true
  dragged = false
  startX = event.clientX
  startScroll = element.scrollLeft
}

function onPointerMove(event: PointerEvent) {
  if (!dragging) return
  const element = scroller.value
  if (!element) return
  const delta = event.clientX - startX
  if (!dragged && Math.abs(delta) > 6) {
    dragged = true
    suppressClick = true
    element.classList.add('is-dragging')
    try {
      element.setPointerCapture(event.pointerId)
    } catch {
      /* evento sintético sem captura de ponteiro */
    }
  }
  if (!dragged) return
  element.scrollLeft = startScroll - delta
}

function endDrag(event: PointerEvent) {
  if (!dragging) return
  dragging = false
  const element = scroller.value
  if (element) {
    element.classList.remove('is-dragging')
    try {
      if (element.hasPointerCapture(event.pointerId)) element.releasePointerCapture(event.pointerId)
    } catch {
      /* evento sintético sem captura de ponteiro */
    }
  }
  window.setTimeout(() => {
    suppressClick = false
  }, 0)
}

function onClickCapture(event: MouseEvent) {
  if (!suppressClick) return
  event.preventDefault()
  event.stopPropagation()
  suppressClick = false
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'ArrowRight') {
    event.preventDefault()
    scrollByPage(1)
  } else if (event.key === 'ArrowLeft') {
    event.preventDefault()
    scrollByPage(-1)
  }
}

onMounted(() => {
  updateArrows()
  window.addEventListener('resize', updateArrows)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', updateArrows)
})

watch(
  () => props.products,
  async () => {
    await nextTick()
    updateArrows()
  },
)
</script>

<template>
  <article
    class="overflow-hidden rounded-card border border-gray-100 bg-white shadow-soft"
    :aria-labelledby="`produtor-${producer.id}`"
  >
    <header class="flex flex-wrap items-center gap-3 border-b border-gray-100 px-3 py-3 sm:px-4">
      <RouterLink
        :to="`/produtores/${producer.slug}`"
        class="group flex min-w-0 flex-1 items-center gap-3"
      >
        <img
          :src="producer.avatar"
          :alt="`Foto de ${producer.owner}`"
          loading="lazy"
          class="h-11 w-11 shrink-0 rounded-full border-2 border-white object-cover keep-white-ring"
        />
        <span class="min-w-0">
          <span
            :id="`produtor-${producer.id}`"
            class="flex items-center gap-1.5 truncate text-sm font-bold text-gray-900 transition-colors group-hover:text-brand-700"
          >
            {{ producer.name }}
            <font-awesome-icon
              v-if="producer.verified"
              :icon="faCircleCheck"
              class="shrink-0 text-xs text-brand-600"
              aria-label="Produtor verificado"
            />
          </span>
          <span class="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-gray-500">
            <span class="inline-flex items-center gap-1">
              <font-awesome-icon :icon="faLocationDot" class="text-[10px]" />
              {{ producer.city }} · {{ producer.distanceKm }} km
            </span>
            <StarRating :rating="producer.rating" :count="producer.reviewCount" />
          </span>
        </span>
      </RouterLink>

      <div class="ml-auto flex shrink-0 items-center gap-1.5">
        <div v-if="overflowing" class="hidden items-center gap-1 sm:flex">
          <button
            type="button"
            class="grid h-8 w-8 place-items-center rounded-full border border-gray-200 text-xs text-gray-600 transition hover:border-brand-300 hover:text-brand-700 disabled:cursor-not-allowed disabled:opacity-40"
            :disabled="!canPrevious"
            aria-label="Ver produtos anteriores"
            @click="scrollByPage(-1)"
          >
            <font-awesome-icon :icon="faChevronLeft" />
          </button>
          <button
            type="button"
            class="grid h-8 w-8 place-items-center rounded-full border border-gray-200 text-xs text-gray-600 transition hover:border-brand-300 hover:text-brand-700 disabled:cursor-not-allowed disabled:opacity-40"
            :disabled="!canNext"
            aria-label="Ver mais produtos"
            @click="scrollByPage(1)"
          >
            <font-awesome-icon :icon="faChevronRight" />
          </button>
        </div>
        <RouterLink
          :to="`/produtores/${producer.slug}`"
          class="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-brand-600 px-3 text-xs font-semibold text-white transition hover:bg-brand-700"
        >
          <font-awesome-icon :icon="faStore" class="text-[11px]" />
          <span class="hidden sm:inline">Ver loja</span>
          <font-awesome-icon :icon="faArrowRight" class="hidden text-[9px] sm:inline" />
          <span class="sr-only sm:hidden">Ver loja</span>
        </RouterLink>
      </div>
    </header>

    <div class="relative">
      <div
        ref="scroller"
        class="shelf-scroll grid cursor-grab grid-flow-col grid-rows-1 gap-2 overflow-x-auto p-3 auto-cols-[88%] sm:auto-cols-[calc((100%-0.5rem)/2)] lg:auto-cols-[calc((100%-1rem)/3)]"
        :class="{ 'sm:grid-rows-2': products.length > 1 }"
        role="region"
        :aria-label="`Produtos de ${producer.name}. Arraste para o lado ou use as setas para ver mais.`"
        tabindex="0"
        @scroll.passive="updateArrows"
        @pointerdown="onPointerDown"
        @pointermove="onPointerMove"
        @pointerup="endDrag"
        @pointercancel="endDrag"
        @click.capture="onClickCapture"
        @keydown="onKeydown"
      >
        <DiscoveryProductCard
          v-for="product in products"
          :key="product.id"
          :product="product"
        />
      </div>
    </div>

    <p class="border-t border-gray-100 px-3 py-2 text-[11px] text-gray-500 sm:px-4">
      {{ products.length }}
      {{ products.length === 1 ? 'produto disponível' : 'produtos disponíveis' }}
      <span v-if="overflowing">· deslize para ver o restante da vitrine</span>
    </p>
  </article>
</template>
