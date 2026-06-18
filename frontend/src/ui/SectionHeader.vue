<script setup lang="ts">
defineProps<{
  title: string
  subtitle?: string
}>()
</script>

<template>
  <header class="section-header">
    <h2 class="title">{{ title }}</h2>
    <p v-if="subtitle" class="subtitle">{{ subtitle }}</p>
  </header>
</template>

<style scoped>
.section-header {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}
.title {
  font-size: var(--font-lg);
  font-weight: var(--weight-semibold);
  line-height: var(--line-tight);
}
.subtitle {
  font-size: var(--font-sm);
  color: var(--color-text-secondary);
}
</style>
