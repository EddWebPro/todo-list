<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    min?: number
    gap?: 'sm' | 'md' | 'lg'
  }>(),
  { min: 220, gap: 'md' },
)

const gridStyle = computed(() => ({
  // min(100%, …) keeps a single column from overflowing when the container is
  // narrower than the requested min track width.
  gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, ${props.min}px), 1fr))`,
}))
</script>

<template>
  <div class="grid" :class="`gap-${gap}`" :style="gridStyle">
    <slot />
  </div>
</template>

<style scoped>
.grid {
  display: grid;
}
.gap-sm {
  gap: var(--space-3);
}
.gap-md {
  gap: var(--space-4);
}
.gap-lg {
  gap: var(--space-6);
}
</style>
