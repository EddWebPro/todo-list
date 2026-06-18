<script setup lang="ts">
import { computed } from 'vue'
import SegmentedControl from './SegmentedControl.vue'

const props = defineProps<{
  modelValue: string
  labels: { low: string; normal: string; high: string }
}>()

defineEmits<{
  (e: 'update:modelValue', value: string): void
}>()

const options = computed(() => [
  { value: 'low', label: props.labels.low },
  { value: 'normal', label: props.labels.normal },
  { value: 'high', label: props.labels.high },
])
</script>

<template>
  <SegmentedControl
    :model-value="modelValue"
    :options="options"
    @update:model-value="$emit('update:modelValue', $event)"
  />
</template>
