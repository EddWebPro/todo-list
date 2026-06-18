<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import NavTabs from '@/ui/NavTabs.vue'
import TodoFilters from '@/pages/todos/components/TodoFilters.vue'
import navItems from '@/navigation/vertical/index'

const route = useRoute()
const { t } = useI18n()

const items = computed(() => navItems.map((i) => ({ to: i.to, label: t(i.title), icon: i.icon })))
const onTodos = computed(() => route.name === 'todos')
</script>

<template>
  <aside class="sidebar">
    <NavTabs :items="items" />

    <div v-if="onTodos" class="sidebar-filters" data-help="filters">
      <span class="sidebar-heading">{{ t('todos.filters') }}</span>
      <TodoFilters />
    </div>
  </aside>
</template>

<style scoped>
.sidebar {
  position: sticky;
  top: var(--header-height);
  align-self: start;
  width: 100%;
  /* no overflow clipping — let the filter dropdowns open past the sidebar box */
  padding: var(--space-5) var(--space-4) var(--space-5) 0;
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
}
.sidebar-filters {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  padding-top: var(--space-5);
  border-top: 1px solid var(--color-border);
}
.sidebar-heading {
  font-size: var(--font-xs);
  font-weight: var(--weight-semibold);
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--color-text-muted);
}
</style>
