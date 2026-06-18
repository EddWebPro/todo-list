<script setup lang="ts">
import { ref } from 'vue'
import Icon from './Icon.vue'

defineProps<{
  modelValue: string
  options: { value: string; label: string }[]
  ariaLabel?: string
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
}>()

const open = ref(false)

function select(value: string) {
  emit('update:modelValue', value)
  open.value = false
}
</script>

<template>
  <div class="locale">
    <button
      type="button"
      class="locale-trigger"
      :aria-label="ariaLabel"
      :aria-expanded="open"
      @click="open = !open"
    >
      <Icon name="language" :size="20" />
    </button>

    <div v-if="open" class="locale-backdrop" @click="open = false"></div>

    <Transition name="locale-pop">
      <div v-if="open" class="locale-panel">
        <button
          v-for="o in options"
          :key="o.value"
          type="button"
          class="locale-option"
          :class="{ active: o.value === modelValue }"
          @click="select(o.value)"
        >
          <Icon v-if="o.value === modelValue" name="check" :size="16" class="locale-check" />
          <span v-else class="locale-check"></span>
          <span>{{ o.label }}</span>
        </button>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.locale {
  position: relative;
  display: inline-flex;
}
.locale-trigger {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--control-md);
  height: var(--control-md);
  border: none;
  border-radius: var(--radius-md);
  background: none;
  color: var(--color-text-secondary);
  cursor: pointer;
  transition:
    background var(--transition-fast),
    color var(--transition-fast);
}
.locale-trigger:hover {
  background: var(--color-surface-2);
  color: var(--color-text-primary);
}
.locale-backdrop {
  position: fixed;
  inset: 0;
  z-index: var(--z-sticky);
}
.locale-panel {
  position: absolute;
  top: calc(100% + var(--space-2));
  right: 0;
  z-index: var(--z-dropdown);
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 160px;
  padding: var(--space-1);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-lg);
}
.locale-option {
  display: flex;
  align-items: center;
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
.locale-option:hover {
  background: var(--color-surface-2);
}
.locale-option.active {
  color: var(--color-accent);
}
.locale-check {
  display: inline-flex;
  width: 16px;
  flex-shrink: 0;
}
.locale-pop-enter-active,
.locale-pop-leave-active {
  transition:
    opacity var(--transition-fast),
    transform var(--transition-fast);
}
.locale-pop-enter-from,
.locale-pop-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}
</style>
