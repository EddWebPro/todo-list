<script setup lang="ts">
import Card from '@/ui/Card.vue'
import Stack from '@/ui/Stack.vue'
import SectionHeader from '@/ui/SectionHeader.vue'

defineProps<{
  title: string
  subtitle?: string
}>()
</script>

<template>
  <Card>
    <Stack gap="lg">
      <SectionHeader :title="title" :subtitle="subtitle" />
      <slot />
    </Stack>
  </Card>
</template>
