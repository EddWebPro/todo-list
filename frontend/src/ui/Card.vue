<script setup lang="ts">
withDefaults(
  defineProps<{
    variant?: 'flat' | 'raised'
    tone?: 'default' | 'danger'
  }>(),
  { variant: 'flat', tone: 'default' },
)
</script>

<template>
  <div class="card" :class="[variant, { danger: tone === 'danger' }]">
    <slot />
  </div>
</template>

<style scoped>
.card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
}
.flat {
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  padding: var(--space-6);
}
.raised {
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-lg);
  padding: var(--space-8);
}
.danger {
  border-color: var(--color-danger);
}

@media (max-width: 480px) {
  .flat {
    padding: var(--space-5);
  }
  .raised {
    padding: var(--space-6);
  }
}
</style>
