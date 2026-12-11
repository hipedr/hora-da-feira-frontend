<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { faCircleCheck, faLocationDot, faSeedling } from '@fortawesome/free-solid-svg-icons'
import type { Producer } from '@/types'
import { useCatalogStore } from '@/stores/catalog'
import StarRating from '@/components/ui/StarRating.vue'

const props = defineProps<{ producer: Producer }>()
const catalog = useCatalogStore()
const productCount = computed(() => catalog.productsByProducer(props.producer.id).length)
</script>

<template>
  <RouterLink
    :to="`/produtores/${producer.slug}`"
    class="group flex flex-col overflow-hidden rounded-card border border-gray-100 bg-white shadow-soft transition duration-200 hover:-translate-y-0.5 hover:shadow-lift"
  >
    <div class="relative h-36 overflow-hidden">
      <img
        :src="producer.cover"
        :alt="`Fazenda ${producer.name}`"
        loading="lazy"
        class="h-full w-full object-cover transition duration-500 group-hover:scale-105"
      />
      <span
        class="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-brand-800 shadow-sm"
      >
        <font-awesome-icon :icon="faSeedling" />
        Produtor local
      </span>
    </div>

    <div class="relative flex flex-1 flex-col gap-1 px-4 pb-4 pt-8">
      <img
        :src="producer.avatar"
        :alt="`Foto de ${producer.owner}`"
        loading="lazy"
        class="absolute -top-7 h-14 w-14 rounded-full border-4 border-white object-cover shadow-sm"
      />
      <h3 class="flex items-center gap-1.5 font-semibold text-gray-900 group-hover:text-brand-700">
        {{ producer.name }}
        <font-awesome-icon
          v-if="producer.verified"
          :icon="faCircleCheck"
          class="text-sm text-brand-600"
          aria-label="Produtor verificado"
        />
      </h3>
      <p class="flex items-center gap-1 text-xs text-gray-500">
        <font-awesome-icon :icon="faLocationDot" />
        {{ producer.city }} · {{ producer.distanceKm }} km
      </p>
      <div class="mt-1 flex items-center justify-between">
        <StarRating :rating="producer.rating" :count="producer.reviewCount" />
        <span class="text-xs text-gray-500">{{ productCount }} produtos</span>
      </div>
    </div>
  </RouterLink>
</template>
