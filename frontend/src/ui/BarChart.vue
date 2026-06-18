<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  data: { label: string; value: number }[]
}>()

const max = computed(() => Math.max(1, ...props.data.map((d) => d.value)))
const heightOf = (value: number) => ({ height: `${Math.round((value / max.value) * 100)}%` })
</script>

<template>
  <div class="chart">
    <div v-for="(d, i) in data" :key="i" class="col">
      <div class="bar-track">
        <div class="bar" :style="heightOf(d.value)" :title="String(d.value)"></div>
      </div>
      <span class="label">{{ d.label }}</span>
    </div>
  </div>
</template>

<style scoped>
.chart {
  display: flex;
  align-items: flex-end;
  gap: var(--space-3);
  height: 160px;
}
.col {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-2);
  height: 100%;
}
.bar-track {
  flex: 1;
  width: 100%;
  max-width: 40px;
  display: flex;
  align-items: flex-end;
  background: var(--color-surface-2);
  border-radius: var(--radius-sm);
  overflow: hidden;
}
.bar {
  width: 100%;
  min-height: 4px;
  background: var(--color-accent);
  border-radius: var(--radius-sm) var(--radius-sm) 0 0;
  transition: height var(--transition-base);
}
.label {
  font-size: var(--font-xs);
  color: var(--color-text-secondary);
  text-transform: capitalize;
}
</style>
