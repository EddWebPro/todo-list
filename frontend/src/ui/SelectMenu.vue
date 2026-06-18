<script setup lang="ts">
import { computed, ref } from 'vue'
import Icon from './Icon.vue'
import Badge from './Badge.vue'

const props = defineProps<{
  modelValue: string
  options: { value: string; label: string; count?: number }[]
  label?: string
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
}>()

const open = ref(false)
const current = computed(() => props.options.find((o) => o.value === props.modelValue))

function select(value: string) {
  emit('update:modelValue', value)
  open.value = false
}
</script>

<template>
  <div class="select">
    <button type="button" class="select-trigger" :aria-expanded="open" @click="open = !open">
      <span v-if="label" class="select-label">{{ label }}</span>
      <span class="select-value">{{ current?.label }}</span>
      <Badge v-if="current && current.count !== undefined" tone="neutral">{{ current.count }}</Badge>
      <Icon name="chevron-down" :size="16" class="select-caret" :class="{ open }" />
    </button>

    <div v-if="open" class="select-backdrop" @click="open = false"></div>

    <Transition name="select-pop">
      <div v-if="open" class="select-panel">
        <button
          v-for="o in options"
          :key="o.value"
          type="button"
          class="select-option"
          :class="{ active: o.value === modelValue }"
          @click="select(o.value)"
        >
          <span class="select-option-label">{{ o.label }}</span>
          <Badge v-if="o.count !== undefined" :tone="o.value === modelValue ? 'accent' : 'neutral'">
            {{ o.count }}
          </Badge>
        </button>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.select {
  position: relative;
}
.select-trigger {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  width: 100%;
  min-width: 140px;
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface-2);
  color: var(--color-text-primary);
  font-size: var(--font-sm);
  font-weight: var(--weight-medium);
  cursor: pointer;
  transition: border-color var(--transition-fast);
}
.select-trigger:hover {
  border-color: var(--color-accent);
}
.select-label {
  flex-shrink: 0;
  color: var(--color-text-secondary);
}
.select-value {
  flex: 1;
  text-align: left;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.select-caret {
  flex-shrink: 0;
  color: var(--color-text-muted);
  transition: transform var(--transition-fast);
}
.select-caret.open {
  transform: rotate(180deg);
}
.select-backdrop {
  position: fixed;
  inset: 0;
  z-index: var(--z-sticky);
}
.select-panel {
  position: absolute;
  top: calc(100% + var(--space-1));
  left: 0;
  right: 0;
  z-index: var(--z-dropdown);
  display: flex;
  flex-direction: column;
  gap: 2px;
  max-height: 280px;
  overflow-y: auto;
  padding: var(--space-1);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-lg);
}
.select-option {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
  width: 100%;
  padding: var(--space-2) var(--space-3);
  border: none;
  background: none;
  border-radius: var(--radius-sm);
  font-size: var(--font-sm);
  color: var(--color-text-primary);
  text-align: left;
  cursor: pointer;
  transition: background var(--transition-fast);
}
.select-option:hover {
  background: var(--color-surface-2);
}
.select-option.active {
  color: var(--color-accent);
}
.select-option-label {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.select-pop-enter-active,
.select-pop-leave-active {
  transition:
    opacity var(--transition-fast),
    transform var(--transition-fast);
}
.select-pop-enter-from,
.select-pop-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}
</style>
