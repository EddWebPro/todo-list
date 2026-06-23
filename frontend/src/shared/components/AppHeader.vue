<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import NavBar from './NavBar.vue'
import Icon from '@/ui/Icon.vue'
import IconButton from '@/ui/IconButton.vue'
import Avatar from '@/ui/Avatar.vue'
import Menu from '@/ui/Menu.vue'
import MenuItem from '@/ui/MenuItem.vue'
import LocaleMenu from '@/ui/LocaleMenu.vue'
import SearchField from '@/ui/SearchField.vue'
import ProgressBar from '@/ui/ProgressBar.vue'
import { useTheme } from '@/shared/composables/useTheme'
import { useLocale } from '@/shared/composables/useLocale'
import { useAuth } from '@/shared/composables/useAuth'
import { useTodos } from '@/pages/todos/composables/useTodos'
import { LOCALES, type Locale } from '@/shared/i18n'
import GuruMark from '@/ui/GuruMark.vue'
import guruLogo from '@/assets/images/guru_logo.png'
import todoLogo from '@/assets/images/todo_logo.png'

const { t, tm, rt } = useI18n()
const { theme, toggleTheme } = useTheme()
const { locale, setLocale } = useLocale()
const { currentUser, logout } = useAuth()
const { search, completed, total, progressPercentage } = useTodos()
const router = useRouter()
const route = useRoute()

// ── Live clock — only HH:mm + date are shown, so a 10s tick is plenty ───────
const now = ref(new Date())
const time = computed(() =>
  new Intl.DateTimeFormat(locale.value, { hour: '2-digit', minute: '2-digit' }).format(now.value),
)
const date = computed(() =>
  new Intl.DateTimeFormat(locale.value, {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
  }).format(now.value),
)

// ── Quote of the day — deterministic by day-of-year, localized ──────────────
const quotes = computed<string[]>(() => {
  const raw = tm('header.quotes') as unknown
  return Array.isArray(raw) ? raw.map((q) => rt(q as string)) : []
})
const quoteOfDay = computed(() => {
  const list = quotes.value
  if (!list.length) return ''
  const start = new Date(now.value.getFullYear(), 0, 0)
  const dayOfYear = Math.floor((now.value.getTime() - start.getTime()) / 86_400_000)
  return list[dayOfYear % list.length]
})

// ── Rotating center slot: clock → quote → promo → progress (pauses on hover) ─
// 'progress' only joins the rotation once there are tasks to report on.
const SLOTS = computed(() =>
  total.value > 0 ? ['clock', 'quote', 'promo', 'progress'] : ['clock', 'quote', 'promo'],
)
const slot = ref(0)
const paused = ref(false)
const currentSlot = computed(() => SLOTS.value[slot.value % SLOTS.value.length])
let clockTimer: ReturnType<typeof setInterval> | undefined
let rotateTimer: ReturnType<typeof setInterval> | undefined

onMounted(() => {
  clockTimer = setInterval(() => (now.value = new Date()), 10_000)
  rotateTimer = setInterval(() => {
    if (!paused.value) slot.value = (slot.value + 1) % SLOTS.value.length
  }, 6_000)
})
onUnmounted(() => {
  clearInterval(clockTimer)
  clearInterval(rotateTimer)
})

// Search from anywhere: typing jumps to the live-filtered todos list.
function onSearch(value: string) {
  search.value = value
  if (route.name !== 'todos') router.push({ name: 'todos' })
}

// On narrow screens the center is hidden; a button reveals a full-width field.
const mobileSearchOpen = ref(false)
const mobileSearchEl = ref<HTMLElement>()
async function openMobileSearch() {
  mobileSearchOpen.value = true
  await nextTick()
  mobileSearchEl.value?.querySelector('input')?.focus()
}
</script>

<template>
  <header class="header">
    <div class="header-inner">
      <RouterLink :to="{ name: 'home' }" class="brand">
        <span class="brand-logos">
          <img :src="todoLogo" alt="Todo Guru" style="width: 50px; height: auto" />
          <GuruMark :size="50" />
          <img :src="guruLogo" alt="" style="width: 100px; height: auto" />
        </span>
        <!-- <span class="brand-name">Todo Guru</span> -->
      </RouterLink>

      <div
        v-if="currentUser"
        class="header-center"
        @mouseenter="paused = true"
        @mouseleave="paused = false"
      >
        <SearchField
          :model-value="search"
          :placeholder="t('todos.searchPlaceholder')"
          :clear-label="t('common.clear')"
          class="header-search"
          @update:model-value="onSearch"
        />
        <span class="header-sep" aria-hidden="true"></span>
        <Transition name="ticker" mode="out-in">
          <div :key="currentSlot" class="header-ticker">
            <template v-if="currentSlot === 'clock'">
              <Icon name="calendar" :size="16" class="ticker-icon" />
              <span class="ticker-time">{{ time }}</span>
              <span class="ticker-date">{{ date }}</span>
            </template>
            <template v-else-if="currentSlot === 'quote'">
              <Icon name="checklist" :size="16" class="ticker-icon" />
              <span class="ticker-quote">{{ quoteOfDay }}</span>
            </template>
            <template v-else-if="currentSlot === 'progress'">
              <Icon name="checklist" :size="16" class="ticker-icon" />
              <span>{{ t('todos.completedOf', { count: completed, total }) }}</span>
              <span class="ticker-progress-bar"><ProgressBar :value="progressPercentage" /></span>
              <span class="ticker-progress-pct">{{ progressPercentage }}%</span>
            </template>
            <span v-else class="ticker-promo">
              <Icon name="flag" :size="14" class="ticker-icon" />
              <span>{{ t('header.promo') }}</span>
            </span>
          </div>
        </Transition>
      </div>

      <div v-if="mobileSearchOpen" ref="mobileSearchEl" class="header-search-mobile">
        <SearchField
          :model-value="search"
          :placeholder="t('todos.searchPlaceholder')"
          :clear-label="t('common.clear')"
          class="header-search-mobile-field"
          @update:model-value="onSearch"
        />
        <IconButton :label="t('common.cancel')" @click="mobileSearchOpen = false">
          <Icon name="close" :size="20" />
        </IconButton>
      </div>

      <NavBar class="header-nav" />

      <div class="header-actions">
        <IconButton
          v-if="currentUser"
          class="header-search-trigger"
          :label="t('todos.searchPlaceholder')"
          @click="openMobileSearch"
        >
          <Icon name="search" :size="20" />
        </IconButton>
        <LocaleMenu
          data-help="language"
          :model-value="locale"
          :options="LOCALES"
          :aria-label="t('lang.toggle')"
          @update:model-value="setLocale($event as Locale)"
        />
        <IconButton data-help="theme" :label="t('theme.toggle')" @click="toggleTheme">
          <Icon :name="theme === 'dark' ? 'sun' : 'moon'" :size="20" />
        </IconButton>

        <Menu v-if="currentUser" data-help="account">
          <template #trigger>
            <Avatar :name="currentUser.name" :avatar="currentUser.avatar" :size="36" />
          </template>
          <template #default="{ close }">
            <div class="menu-head">
              <Avatar :name="currentUser.name" :avatar="currentUser.avatar" :size="44" />
              <div class="menu-id">
                <span class="menu-name">{{ currentUser.name }}</span>
                <span class="menu-email">{{ currentUser.email }}</span>
              </div>
            </div>
            <MenuItem :to="{ name: 'account-profile' }" @click="close">
              <Icon name="user" :size="18" />
              <span>{{ t('account.title') }}</span>
            </MenuItem>
            <MenuItem danger @select="logout">
              <Icon name="logout" :size="18" />
              <span>{{ t('auth.logout') }}</span>
            </MenuItem>
          </template>
        </Menu>
      </div>
    </div>
  </header>
</template>

<style scoped>
.header {
  position: sticky;
  top: 0;
  z-index: var(--z-sticky);
  background: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
}
.header-inner {
  position: relative;
  width: 100%;
  max-width: var(--shell-max);
  margin-inline: auto;
  padding-inline: var(--space-4);
  height: var(--header-height);
  display: flex;
  align-items: center;
  gap: var(--space-3);
}
/* Center cluster — absolutely centered so it stays put regardless of the
   brand/actions widths on either side. Holds the search + a rotating slot. */
.header-center {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  display: flex;
  align-items: center;
  gap: var(--space-3);
  max-width: 56%;
}
.header-search {
  width: 220px; /* no width token exists; header is app-chrome (guard-exempt) */
  flex-shrink: 0;
}
.header-sep {
  width: 1px;
  height: var(--space-6);
  background: var(--color-border);
  flex-shrink: 0;
}
.header-ticker {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  min-width: 0;
  font-size: var(--font-sm);
  color: var(--color-text-secondary);
  white-space: nowrap;
}
.ticker-icon {
  color: var(--color-accent);
  flex-shrink: 0;
}
.ticker-time {
  font-weight: var(--weight-semibold);
  color: var(--color-text-primary);
  font-variant-numeric: tabular-nums;
}
.ticker-date {
  text-transform: capitalize;
}
.ticker-quote {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 280px; /* keep long quotes from blowing out the header */
  font-style: italic;
}
.ticker-promo {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-1) var(--space-3);
  border: 1px dashed var(--color-border);
  border-radius: var(--radius-full);
  color: var(--color-text-muted);
  font-size: var(--font-xs);
  text-transform: uppercase;
  letter-spacing: 0.04em;
}
.ticker-progress-bar {
  display: block;
  width: 72px; /* no width token exists; header is app-chrome (guard-exempt) */
}
.ticker-progress-pct {
  font-weight: var(--weight-semibold);
  color: var(--color-text-primary);
  font-variant-numeric: tabular-nums;
}
/* Crossfade between rotating slots. */
.ticker-enter-active,
.ticker-leave-active {
  transition:
    opacity var(--transition-base),
    transform var(--transition-base);
}
.ticker-enter-from {
  opacity: 0;
  transform: translateY(6px);
}
.ticker-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}
@media (prefers-reduced-motion: reduce) {
  .ticker-enter-active,
  .ticker-leave-active {
    transition: none;
  }
}
/* Mobile search: a trigger button (shown only when the center is hidden) that
   reveals a full-width field overlaying the header row. */
.header-search-trigger {
  display: none;
}
.header-search-mobile {
  position: absolute;
  inset: 0;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding-inline: var(--space-4);
  background: var(--color-surface);
}
.header-search-mobile-field {
  flex: 1;
  min-width: 0;
}
/* Hide on narrow screens — the burger appears and the center has no room. */
@media (max-width: 1024px) {
  .header-center {
    display: none;
  }
  .header-search-trigger {
    display: inline-flex;
  }
}
.brand {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  margin-right: auto;
}
.brand-logos {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
}
.brand-logos img {
  height: 28px;
  width: auto;
  border-radius: var(--radius-sm);
}
.brand-name {
  font-size: var(--font-md);
  font-weight: var(--weight-bold);
  color: var(--color-text-primary);
}
.header-actions {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}
.menu-head {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-3);
  border-bottom: 1px solid var(--color-border);
  margin-bottom: var(--space-2);
}
.menu-id {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.menu-name {
  font-weight: var(--weight-semibold);
  font-size: var(--font-sm);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.menu-email {
  font-size: var(--font-xs);
  color: var(--color-text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Phones: the brand + 5 action icons don't fit 375px, so the row overflowed and
   stretched the whole document. Drop the wide ".guru" wordmark and tighten the
   gaps so everything fits the viewport. */
@media (max-width: 768px) {
  .header-inner {
    gap: var(--space-2);
    padding-inline: var(--space-3);
  }
  .header-actions {
    gap: var(--space-1);
  }
  .brand-logos > img:last-of-type {
    display: none;
  }
}
</style>
