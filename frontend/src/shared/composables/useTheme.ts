import { ref, watch } from 'vue'

export type Theme = 'light' | 'dark'

const STORAGE_KEY = 'theme'

function getInitialTheme(): Theme {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (saved === 'light' || saved === 'dark') return saved
  const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches
  return prefersDark ? 'dark' : 'light'
}

function apply(value: Theme) {
  const el = document.documentElement
  el.classList.remove('theme-light', 'theme-dark')
  el.classList.add(`theme-${value}`)
}

// Module-level singleton state — shared by Header, Settings and any consumer.
const theme = ref<Theme>(getInitialTheme())
apply(theme.value) // apply immediately at import time to avoid a flash

watch(theme, (value) => {
  localStorage.setItem(STORAGE_KEY, value)
  apply(value)
})

export const useTheme = () => {
  const toggleTheme = () => {
    theme.value = theme.value === 'light' ? 'dark' : 'light'
  }

  const setTheme = (value: Theme) => {
    theme.value = value
  }

  return { theme, toggleTheme, setTheme }
}
