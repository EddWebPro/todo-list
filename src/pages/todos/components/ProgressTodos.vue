<script setup lang="ts">
const props = defineProps<{
  counter: number
  total: number
  progressPercentage: number
}>()

const emits = defineEmits<{
  (e: 'update:counter', value: number): void
  (e: 'update:total', value: number): void
  (e: 'update:progressPercentage', value: number): void
}>()
</script>

<template>
  <div class="stats-card">
    <div class="stats-header">
      <h2 class="stats-title">Progress Overview</h2>
      <div class="stats-counter">
        <span class="counter-number">{{ counter }}</span>
        <span class="counter-divider">/</span>
        <span class="counter-total">{{ total }}</span>
      </div>
    </div>

    <div class="progress-bar">
      <div class="progress-fill" :style="{ width: progressPercentage + '%' }">
        <span class="progress-text" v-if="progressPercentage > 10">{{ progressPercentage }}%</span>
      </div>
    </div>

    <p class="stats-description">{{ counter }} of {{ total }} tasks completed</p>
  </div>
</template>

<style scoped>
.stats-card {
  background: var(--color-surface);
  backdrop-filter: blur(20px);
  padding: 30px;
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow);
}

.stats-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.stats-title {
  font-size: 20px;
  font-weight: 600;
  color: var(--color-text-primary);
}

.stats-counter {
  display: flex;
  align-items: baseline;
  gap: 5px;
  font-weight: 700;
}

.counter-number {
  font-size: 32px;
  color: var(--color-accent);
}

.counter-divider {
  font-size: 24px;
  color: var(--color-text-secondary);
}

.counter-total {
  font-size: 24px;
  color: var(--color-text-secondary);
}

.progress-bar {
  height: 12px;
  background: var(--color-accent-soft);
  border-radius: 100px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
  border-radius: 100px;
  transition: width 0.5s ease;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding-right: 10px;
}

.progress-text {
  font-size: 10px;
  font-weight: 700;
  color: white;
}

.stats-description {
  margin-top: 12px;
  color: var(--color-text-secondary);
  font-size: 14px;
}
</style>
