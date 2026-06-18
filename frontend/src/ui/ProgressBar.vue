<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  value: number
}>()

const fillStyle = computed(() => ({ width: `${Math.max(0, Math.min(100, props.value))}%` }))
</script>

<template>
  <div class="track" role="progressbar" :aria-valuenow="value" aria-valuemin="0" aria-valuemax="100">
    <div class="fill" :style="fillStyle"></div>
  </div>
</template>

<style scoped>
.track {
  height: 10px;
  background: var(--color-surface-2);
  border-radius: var(--radius-full);
  overflow: hidden;
}
.fill {
  height: 100%;
  background: var(--color-accent);
  border-radius: var(--radius-full);
  transition: width var(--transition-base);
}
</style>
