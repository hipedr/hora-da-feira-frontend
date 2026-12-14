<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    tone?: 'brand' | 'tomato' | 'neutral' | 'success' | 'inverse'
  }>(),
  { tone: 'brand' },
)

const tones: Record<string, string> = {
  brand: 'bg-brand-50 text-brand-800 ring-1 ring-inset ring-brand-200',
  tomato: 'bg-tomato-50 text-tomato-700 ring-1 ring-inset ring-tomato-200',
  neutral: 'bg-gray-100 text-gray-700',
  success: 'bg-brand-600 text-white',
  inverse: 'bg-brand-800 text-brand-100 ring-1 ring-inset ring-brand-700',
}

const classes = computed(() => [
  'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold',
  tones[props.tone],
])
</script>

<template>
  <span :class="classes"><slot /></span>
</template>
