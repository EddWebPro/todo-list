import { useI18n } from 'vue-i18n'
import type { Locale } from '@/shared/i18n'

const STORAGE_KEY = 'locale'

export const useLocale = () => {
  const { locale } = useI18n()

  const setLocale = (value: Locale) => {
    locale.value = value
    localStorage.setItem(STORAGE_KEY, value)
    document.documentElement.lang = value
  }

  const toggleLocale = () => {
    setLocale(locale.value === 'ru' ? 'en' : 'ru')
  }

  return { locale, setLocale, toggleLocale }
}
