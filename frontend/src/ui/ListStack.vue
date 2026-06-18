<script setup lang="ts"></script>

<template>
  <TransitionGroup name="list" tag="div" class="list">
    <slot />
  </TransitionGroup>
</template>

<style scoped>
.list {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}
.list-enter-active,
.list-leave-active {
  transition: all var(--transition-slow);
}
.list-enter-from {
  opacity: 0;
  transform: translateY(-12px);
}
.list-leave-to {
  opacity: 0;
  transform: translateX(24px);
}
.list-move {
  transition: transform var(--transition-slow);
}
</style>
