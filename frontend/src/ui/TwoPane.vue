<script setup lang="ts"></script>

<template>
  <div class="two-pane">
    <aside class="aside">
      <slot name="aside" />
    </aside>
    <div class="main">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.two-pane {
  display: grid;
  grid-template-columns: 220px minmax(0, 1fr);
  gap: var(--space-6);
  align-items: start;
}
.aside {
  position: sticky;
  top: calc(var(--header-height) + var(--space-4));
  min-width: 0;
}
/* min-width:0 lets the content column shrink instead of overflowing the grid */
.main {
  min-width: 0;
}

@media (max-width: 768px) {
  .two-pane {
    grid-template-columns: 1fr;
    gap: var(--space-4);
  }
  .aside {
    position: static;
  }
}
</style>
