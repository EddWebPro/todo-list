<script setup lang="ts">
defineProps<{
  title: string
}>()
</script>

<template>
  <header class="page-header">
    <h1 class="title">{{ title }}</h1>
    <div v-if="$slots.actions" class="actions">
      <slot name="actions" />
    </div>
  </header>
</template>

<style scoped>
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
}
.title {
  font-size: var(--font-xl);
  font-weight: var(--weight-bold);
  line-height: var(--line-tight);
}
</style>
