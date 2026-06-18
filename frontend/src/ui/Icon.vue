<script setup lang="ts">
import { icons, type IconName } from './icons/registry'

withDefaults(
  defineProps<{
    name: IconName
    size?: number
  }>(),
  { size: 20 },
)
</script>

<template>
  <component :is="icons[name]" :size="size" />
</template>
