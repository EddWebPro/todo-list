import { ref, onMounted, watch } from 'vue'

export const useTheme = () => {
  const theme = ref<'light' | 'dark'>('light')

  onMounted(() => {
    const saved = localStorage.getItem('theme')
    if (saved) theme.value = saved as 'light' | 'dark'

    document.body.className = `theme-${theme.value}`
  })

  const toggleTheme = () => {
    theme.value = theme.value === 'light' ? 'dark' : 'light'
    localStorage.setItem('theme', theme.value)
  }

  watch(theme, (newTheme) => {
    document.body.className = `theme-${newTheme}`
  })

  return { theme, toggleTheme }
}
