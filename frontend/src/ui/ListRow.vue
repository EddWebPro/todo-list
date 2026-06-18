<script setup lang="ts">
withDefaults(
  defineProps<{
    muted?: boolean
  }>(),
  { muted: false },
)
</script>

<template>
  <div class="row" :class="{ muted }">
    <div v-if="$slots.lead" class="lead">
      <slot name="lead" />
    </div>
    <div class="content">
      <slot />
    </div>
    <div v-if="$slots.actions" class="actions">
      <slot name="actions" />
    </div>
  </div>
</template>

<style scoped>
.row {
  background: var(--color-surface-2);
  border: 1px solid transparent;
  padding: var(--space-4);
  border-radius: var(--radius-md);
  display: flex;
  gap: var(--space-3);
  align-items: flex-start;
  transition:
    border-color var(--transition-fast),
    box-shadow var(--transition-fast);
}
.row:hover {
  border-color: var(--color-border);
  box-shadow: var(--shadow-sm);
}
.muted {
  opacity: 0.6;
}
.lead {
  flex-shrink: 0;
  padding-top: 2px;
}
.content {
  flex: 1;
  min-width: 0;
}
.actions {
  display: flex;
  gap: var(--space-2);
  flex-shrink: 0;
}

@media (max-width: 480px) {
  .row {
    flex-wrap: wrap;
  }
  .actions {
    width: 100%;
    justify-content: flex-end;
  }
}
</style>
