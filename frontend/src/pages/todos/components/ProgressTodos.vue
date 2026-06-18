<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import Card from '@/ui/Card.vue'
import Stack from '@/ui/Stack.vue'
import ProgressBar from '@/ui/ProgressBar.vue'

defineProps<{
  counter: number
  total: number
  progressPercentage: number
}>()

const { t } = useI18n()
</script>

<template>
  <Card>
    <Stack gap="md">
      <Stack direction="row" justify="between" align="center">
        <h2 class="type-h2">{{ t('todos.progressOverview') }}</h2>
        <div>
          <span class="type-h1 text-accent">{{ counter }}</span>
          <span class="type-h2 text-secondary"> / {{ total }}</span>
        </div>
      </Stack>

      <ProgressBar :value="progressPercentage" />

      <p class="type-small text-secondary">
        {{ t('todos.completedOf', { count: counter, total }) }}
      </p>
    </Stack>
  </Card>
</template>
