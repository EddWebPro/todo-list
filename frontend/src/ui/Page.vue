<script setup lang="ts"></script>

<template>
  <div class="page">
    <slot />
  </div>
</template>

<style scoped>
.page {
  width: 100%;
  /* horizontal width + gutter come from the app-body grid; the page just owns
     its vertical rhythm so content lines up with the header/sidebar columns */
  padding-block: var(--space-8);
}

@media (max-width: 480px) {
  .page {
    padding-block: var(--space-5);
  }
}
</style>
