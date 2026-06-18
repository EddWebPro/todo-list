<script setup lang="ts">
withDefaults(
  defineProps<{
    gap?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
    direction?: 'col' | 'row'
    align?: 'start' | 'center' | 'end' | 'stretch'
    justify?: 'start' | 'center' | 'end' | 'between'
    wrap?: boolean
    // when this stack is itself a flex item: grow to fill, or refuse to shrink
    grow?: boolean
    shrink?: boolean
  }>(),
  { gap: 'md', direction: 'col', align: 'stretch', justify: 'start', wrap: false, shrink: true },
)
</script>

<template>
  <div
    class="stack"
    :class="[
      `dir-${direction}`,
      `gap-${gap}`,
      `align-${align}`,
      `justify-${justify}`,
      { wrap, grow, 'no-shrink': !shrink },
    ]"
  >
    <slot />
  </div>
</template>

<style scoped>
.stack {
  display: flex;
  min-width: 0;
}
.dir-col {
  flex-direction: column;
}
.dir-row {
  flex-direction: row;
}
.wrap {
  flex-wrap: wrap;
}
.grow {
  flex: 1 1 0%;
  min-width: 0;
}
.no-shrink {
  flex-shrink: 0;
}

.gap-xs {
  gap: var(--space-2);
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
.gap-xl {
  gap: var(--space-8);
}

.align-start {
  align-items: flex-start;
}
.align-center {
  align-items: center;
}
.align-end {
  align-items: flex-end;
}
.align-stretch {
  align-items: stretch;
}

.justify-start {
  justify-content: flex-start;
}
.justify-center {
  justify-content: center;
}
.justify-end {
  justify-content: flex-end;
}
.justify-between {
  justify-content: space-between;
}
</style>
