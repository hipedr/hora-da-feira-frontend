<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'accent'
    size?: 'sm' | 'md' | 'lg'
    block?: boolean
    type?: 'button' | 'submit' | 'reset'
  }>(),
  { variant: 'primary', size: 'md', block: false, type: 'button' },
)

const variants: Record<string, string> = {
  primary: 'bg-brand-600 text-white hover:bg-brand-700 shadow-sm',
  accent: 'bg-tomato-500 text-white hover:bg-tomato-600 shadow-sm',
  secondary:
    'border border-brand-200 bg-white text-brand-800 hover:border-brand-400 hover:bg-brand-50',
  ghost: 'bg-transparent text-gray-700 hover:bg-gray-100',
  danger: 'bg-tomato-600 text-white hover:bg-tomato-700',
}

const sizes: Record<string, string> = {
  sm: 'h-9 gap-2 px-3 text-sm',
  md: 'h-11 gap-2 px-5 text-sm',
  lg: 'h-12 gap-2.5 px-7 text-base',
}

const classes = computed(() => [
  'inline-flex items-center justify-center rounded-full font-semibold transition-colors',
  'disabled:cursor-not-allowed disabled:opacity-50',
  variants[props.variant],
  sizes[props.size],
  props.block ? 'w-full' : '',
])
</script>

<template>
  <button :type="type" :class="classes">
    <slot />
  </button>
</template>
