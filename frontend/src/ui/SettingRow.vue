<script setup lang="ts">
defineProps<{
  label: string
  hint?: string
}>()
</script>

<template>
  <div class="setting-row">
    <div class="text">
      <span class="label">{{ label }}</span>
      <span v-if="hint" class="hint">{{ hint }}</span>
    </div>
    <div class="control">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.setting-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  flex-wrap: wrap;
}
.text {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  min-width: 0;
}
.label {
  font-size: var(--font-md);
  font-weight: var(--weight-medium);
}
.hint {
  font-size: var(--font-sm);
  color: var(--color-text-secondary);
}
/* fixed, comfortable control width so segmented buttons (On/Off) get full room
   and never clip their labels; controls also stay aligned across rows */
.control {
  flex: 0 0 auto;
  width: 260px;
  max-width: 100%;
}

/* phones: label on top, control full-width below */
@media (max-width: 560px) {
  .setting-row {
    flex-direction: column;
    align-items: stretch;
  }
  .control {
    width: 100%;
  }
}
</style>
