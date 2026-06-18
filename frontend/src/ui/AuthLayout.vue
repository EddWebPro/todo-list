<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import Icon from './Icon.vue'
import Card from './Card.vue'
import { useTheme } from '@/shared/composables/useTheme'
import { useLocale } from '@/shared/composables/useLocale'
import logo from '@/assets/images/todo_logo.png'

defineProps<{
  title: string
  subtitle: string
}>()

const { t } = useI18n()
const { theme, toggleTheme } = useTheme()
const { locale, toggleLocale } = useLocale()
</script>

<template>
  <div class="auth">
    <div class="auth-toggles">
      <button type="button" class="toggle" :title="t('lang.toggle')" @click="toggleLocale">
        <Icon name="language" :size="18" />
        <span>{{ locale.toUpperCase() }}</span>
      </button>
      <button type="button" class="toggle" :title="t('theme.toggle')" @click="toggleTheme">
        <Icon :name="theme === 'dark' ? 'sun' : 'moon'" :size="18" />
      </button>
    </div>

    <Card variant="raised" class="auth-card">
      <div class="auth-brand">
        <img :src="logo" alt="Todo Guru" class="auth-logo" />
        <span class="auth-brandname">Todo Guru</span>
      </div>

      <h1 class="auth-title">{{ title }}</h1>
      <p class="auth-subtitle">{{ subtitle }}</p>

      <slot />

      <div class="auth-footer">
        <slot name="footer" />
      </div>
    </Card>
  </div>
</template>

<style scoped>
.auth {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-5);
  position: relative;
}
.auth-toggles {
  position: absolute;
  top: var(--space-5);
  right: var(--space-5);
  display: flex;
  gap: var(--space-2);
}
.toggle {
  height: var(--control-sm);
  padding: 0 var(--space-3);
  border: 1px solid var(--color-border);
  background: var(--color-surface);
  color: var(--color-text-secondary);
  border-radius: var(--radius-md);
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  font-size: var(--font-xs);
  font-weight: var(--weight-semibold);
  cursor: pointer;
  transition: border-color var(--transition-fast);
}
.toggle:hover {
  border-color: var(--color-accent);
  color: var(--color-accent);
}
.auth-card {
  width: 100%;
  max-width: 400px;
}
.auth-brand {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  margin-bottom: var(--space-6);
}
.auth-logo {
  width: 32px;
  height: 32px;
  border-radius: var(--radius-sm);
}
.auth-brandname {
  font-size: var(--font-md);
  font-weight: var(--weight-bold);
}
.auth-title {
  font-size: var(--font-xl);
  font-weight: var(--weight-bold);
  margin-bottom: var(--space-2);
}
.auth-subtitle {
  color: var(--color-text-secondary);
  font-size: var(--font-sm);
  margin-bottom: var(--space-6);
}
.auth-footer {
  margin-top: var(--space-6);
  text-align: center;
  font-size: var(--font-sm);
  color: var(--color-text-secondary);
}
</style>
