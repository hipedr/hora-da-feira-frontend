<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import {
  faCalendarCheck,
  faCircleCheck,
  faHeart,
  faLocationDot,
  faSeedling,
  faStore,
  faTractor,
  faTruckFast,
} from '@fortawesome/free-solid-svg-icons'
import { useCatalogStore } from '@/stores/catalog'
import { brl } from '@/services/format'
import BaseBadge from '@/components/ui/BaseBadge.vue'
import StarRating from '@/components/ui/StarRating.vue'
import ProductCard from '@/components/marketplace/ProductCard.vue'

const route = useRoute()
const catalog = useCatalogStore()

const producer = computed(() => catalog.producerBySlug(String(route.params.slug)))
const products = computed(() =>
  producer.value
    ? catalog.productsByProducer(producer.value.id).map(catalog.withProducer)
    : [],
)
const following = ref(false)
</script>

<template>
  <div v-if="producer">
    <div class="relative h-56 overflow-hidden bg-gray-100 sm:h-72 lg:h-80">
      <img :src="producer.cover" :alt="producer.name" class="h-full w-full object-cover" />
      <div class="absolute inset-0 bg-linear-to-t from-black/70 via-black/20 to-transparent" />
      <div class="container-page absolute inset-x-0 bottom-0 pb-5">
        <p class="inline-flex items-center gap-1.5 rounded-full bg-brand-600 px-3 py-1 text-[11px] font-semibold text-white">
          <font-awesome-icon :icon="faSeedling" />
          Produtor local
        </p>
        <h1 class="mt-2 flex flex-wrap items-center gap-2 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
          {{ producer.name }}
          <font-awesome-icon
            v-if="producer.verified"
            :icon="faCircleCheck"
            class="text-xl text-brand-300"
            aria-label="Produtor verificado"
          />
        </h1>
        <p class="mt-1 flex flex-wrap items-center gap-2 text-sm text-white/85">
          <span class="inline-flex items-center gap-1">
            <font-awesome-icon :icon="faLocationDot" />
            {{ producer.city }}, {{ producer.state }} · {{ producer.distanceKm }} km
          </span>
          <span class="text-white/40">·</span>
          <span>por {{ producer.owner }}</span>
        </p>
      </div>
    </div>

    <div class="container-page">
      <div class="relative -mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div class="rounded-card border border-gray-100 bg-white p-4 shadow-soft">
          <p class="text-xs text-gray-500">Avaliação</p>
          <div class="mt-1"><StarRating :rating="producer.rating" :count="producer.reviewCount" size="md" /></div>
        </div>
        <div class="rounded-card border border-gray-100 bg-white p-4 shadow-soft">
          <p class="text-xs text-gray-500">Na feira desde</p>
          <p class="mt-1 text-lg font-bold text-gray-900">{{ producer.since }}</p>
        </div>
        <div class="rounded-card border border-gray-100 bg-white p-4 shadow-soft">
          <p class="text-xs text-gray-500">Entrega</p>
          <p class="mt-1 text-lg font-bold text-gray-900">{{ brl(producer.deliveryFee) }}</p>
        </div>
        <div class="rounded-card border border-gray-100 bg-white p-4 shadow-soft">
          <p class="text-xs text-gray-500">Raio de entrega</p>
          <p class="mt-1 text-lg font-bold text-gray-900">{{ producer.deliveryRadiusKm }} km</p>
        </div>
      </div>

      <div class="mt-8 grid gap-8 lg:grid-cols-[320px_1fr]">
        <aside class="lg:sticky lg:top-24 lg:self-start">
          <div class="rounded-card border border-gray-100 bg-white p-5 shadow-soft">
            <div class="flex items-center gap-3">
              <img :src="producer.avatar" :alt="producer.owner" class="h-14 w-14 rounded-full object-cover" />
              <div>
                <p class="text-sm font-semibold text-gray-900">{{ producer.owner }}</p>
                <p class="text-xs text-gray-500">Produtor responsável</p>
              </div>
            </div>

            <p class="mt-4 text-sm leading-relaxed text-gray-600">{{ producer.story }}</p>

            <div class="mt-4 flex flex-wrap gap-2">
              <BaseBadge v-for="cert in producer.certifications" :key="cert" tone="brand">
                {{ cert }}
              </BaseBadge>
            </div>

            <div class="mt-5 space-y-2 border-t border-gray-100 pt-4 text-sm">
              <p class="flex items-center gap-2 text-gray-700">
                <font-awesome-icon :icon="faTruckFast" class="text-brand-600" />
                Entrega em até {{ producer.deliveryRadiusKm }} km
              </p>
              <p v-if="producer.pickup" class="flex items-center gap-2 text-gray-700">
                <font-awesome-icon :icon="faStore" class="text-brand-600" />
                Retirada na fazenda
              </p>
              <p class="flex items-center gap-2 text-gray-700">
                <font-awesome-icon :icon="faCalendarCheck" class="text-brand-600" />
                Colheita semanal
              </p>
            </div>

            <button
              type="button"
              class="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border px-4 text-sm font-semibold transition"
              :class="following ? 'border-tomato-200 bg-tomato-50 text-tomato-700' : 'border-gray-200 text-gray-700 hover:border-brand-300'"
              @click="following = !following"
            >
              <font-awesome-icon :icon="faHeart" />
              {{ following ? 'Seguindo este produtor' : 'Seguir produtor' }}
            </button>
          </div>
        </aside>

        <section>
          <div class="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 class="text-xl font-bold tracking-tight text-gray-900">Produtos da fazenda</h2>
              <p class="text-sm text-gray-600">{{ products.length }} itens colhidos por aqui</p>
            </div>
            <p class="inline-flex items-center gap-1.5 text-xs text-gray-500">
              <font-awesome-icon :icon="faTractor" />
              {{ producer.city }}
            </p>
          </div>

          <div class="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <ProductCard v-for="product in products" :key="product.id" :product="product" />
          </div>

          <div
            v-if="products.length === 0"
            class="mt-4 rounded-card border border-dashed border-gray-200 bg-white p-10 text-center text-sm text-gray-600"
          >
            Este produtor está preparando a próxima colheita.
          </div>
        </section>
      </div>

      <div class="mt-10">
        <RouterLink to="/mercado" class="text-sm font-semibold text-brand-700 hover:underline">
          ← Voltar ao mercado
        </RouterLink>
      </div>
    </div>
  </div>

  <div v-else class="container-page py-20 text-center">
    <h1 class="text-2xl font-bold text-gray-900">Produtor não encontrado</h1>
    <p class="mt-2 text-sm text-gray-600">Talvez ele tenha mudado de endereço. Explore outros produtores.</p>
    <RouterLink
      to="/mercado"
      class="mt-5 inline-flex h-11 items-center rounded-full bg-brand-600 px-6 text-sm font-semibold text-white hover:bg-brand-700"
    >
      Ver mercado
    </RouterLink>
  </div>
</template>
