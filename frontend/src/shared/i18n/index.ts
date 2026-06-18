import { createI18n } from 'vue-i18n'
import ru from './locales/ru'
import en from './locales/en'
import kk from './locales/kk'

export type Locale = 'ru' | 'en' | 'kk'

// Languages offered in the switcher — shown in their native names.
export const LOCALES: { value: Locale; label: string }[] = [
  { value: 'ru', label: 'Русский' },
  { value: 'en', label: 'English' },
  { value: 'kk', label: 'Қазақша' },
]

const STORAGE_KEY = 'locale'

function getInitialLocale(): Locale {
  const saved = localStorage.getItem(STORAGE_KEY)
  return LOCALES.some((l) => l.value === saved) ? (saved as Locale) : 'ru'
}

export const i18n = createI18n({
  legacy: false,
  globalInjection: true,
  locale: getInitialLocale(),
  fallbackLocale: 'en',
  messages: { ru, en, kk },
})

// Keep <html lang> in sync with the initial locale.
document.documentElement.lang = i18n.global.locale.value
