<script setup lang="ts">
import { faStar } from '@fortawesome/free-solid-svg-icons'
import { decimal } from '@/services/format'

withDefaults(
  defineProps<{
    rating: number
    count?: number
    size?: 'sm' | 'md'
  }>(),
  { count: 0, size: 'sm' },
)
</script>

<template>
  <span class="inline-flex items-center gap-1" :class="size === 'sm' ? 'text-xs' : 'text-sm'">
    <font-awesome-icon :icon="faStar" class="text-tomato-500" />
    <span class="font-semibold text-gray-900">{{ decimal(rating) }}</span>
    <span v-if="count" class="text-gray-500">({{ count }})</span>
  </span>
</template>
