<script setup lang="ts">
import { computed } from 'vue'
import Menu from './Menu.vue'
import MenuItem from './MenuItem.vue'
import Icon from './Icon.vue'
import type { IconName } from './icons/registry'

const props = withDefaults(
  defineProps<{
    modelValue: string
    label: string
    options: { value: string; label: string }[]
    icon?: IconName
  }>(),
  { icon: 'arrows-sort' },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
}>()

const currentLabel = computed(
  () => props.options.find((o) => o.value === props.modelValue)?.label ?? props.label,
)

const onSelect = (value: string, close: () => void) => {
  emit('update:modelValue', value)
  close()
}
</script>

<template>
  <Menu>
    <template #trigger>
      <span class="sort-trigger">
        <Icon :name="icon" :size="16" />
        <span>{{ currentLabel }}</span>
        <Icon name="chevron-down" :size="14" />
      </span>
    </template>
    <template #default="{ close }">
      <MenuItem v-for="o in options" :key="o.value" @select="onSelect(o.value, close)">
        <Icon v-if="o.value === modelValue" name="check" :size="16" />
        <span>{{ o.label }}</span>
      </MenuItem>
    </template>
  </Menu>
</template>

<style scoped>
.sort-trigger {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  font-size: var(--font-sm);
  font-weight: var(--weight-medium);
  color: var(--color-text-secondary);
  white-space: nowrap;
  transition:
    border-color var(--transition-fast),
    color var(--transition-fast);
}
.sort-trigger:hover {
  border-color: var(--color-accent);
  color: var(--color-accent);
}
</style>
