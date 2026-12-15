<script setup lang="ts">
import { faMoon, faSun } from '@fortawesome/free-solid-svg-icons'
import { useThemeStore } from '@/stores/theme'

const theme = useThemeStore()
</script>

<template>
  <button
    type="button"
    class="grid h-10 w-10 place-items-center rounded-full text-gray-600 transition hover:bg-gray-100"
    :aria-label="theme.isDark ? 'Ativar modo claro' : 'Ativar modo escuro'"
    :aria-pressed="theme.isDark"
    :title="theme.isDark ? 'Modo claro' : 'Modo escuro'"
    @click="theme.toggle()"
  >
    <font-awesome-icon :icon="theme.isDark ? faSun : faMoon" />
  </button>
</template>
