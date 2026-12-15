import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'

export type Theme = 'light' | 'dark'

const STORAGE_KEY = 'hdf.theme.v1'

function loadTheme(): Theme {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored === 'light' || stored === 'dark') return stored
  } catch {
    /* storage bloqueado */
  }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export const useThemeStore = defineStore('theme', () => {
  const theme = ref<Theme>(loadTheme())
  const isDark = computed(() => theme.value === 'dark')

  function apply() {
    const root = document.documentElement
    root.classList.toggle('dark', isDark.value)
    root.style.colorScheme = theme.value
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
    if (meta) meta.content = isDark.value ? '#0a1310' : '#059669'
  }

  function set(value: Theme) {
    theme.value = value
  }

  function toggle() {
    theme.value = isDark.value ? 'light' : 'dark'
  }

  watch(
    theme,
    (value) => {
      apply()
      try {
        localStorage.setItem(STORAGE_KEY, value)
      } catch {
        /* storage bloqueado */
      }
    },
    { immediate: true },
  )

  return { theme, isDark, set, toggle }
})
