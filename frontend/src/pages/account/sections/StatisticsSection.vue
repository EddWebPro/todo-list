<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import AccountSection from '../components/AccountSection.vue'
import Stack from '@/ui/Stack.vue'
import Grid from '@/ui/Grid.vue'
import StatCard from '@/ui/StatCard.vue'
import BarChart from '@/ui/BarChart.vue'
import * as api from '@/api/todos'
import type { ITodo } from '@/pages/todos/types/interfaces/todo'

const { t, locale } = useI18n()

const todos = ref<ITodo[]>([])
const loading = ref(false)
const error = ref<string | null>(null)

onMounted(async () => {
  loading.value = true
  error.value = null
  try {
    todos.value = await api.listTodos()
  } catch {
    error.value = 'error'
  } finally {
    loading.value = false
  }
})

const total = computed(() => todos.value.length)
const completed = computed(() => todos.value.filter((todo) => todo.isDone).length)
const active = computed(() => total.value - completed.value)
const rate = computed(() =>
  total.value === 0 ? 0 : Math.round((completed.value / total.value) * 100),
)

const activity = computed(() => {
  const days: { label: string; value: number }[] = []
  const today = new Date()
  const weekday = new Intl.DateTimeFormat(locale.value, { weekday: 'short' })
  for (let i = 6; i >= 0; i--) {
    const day = new Date(today)
    day.setDate(today.getDate() - i)
    const key = day.toISOString().slice(0, 10)
    const value = todos.value.filter((todo) => todo.completedAt?.slice(0, 10) === key).length
    days.push({ label: weekday.format(day), value })
  }
  return days
})

const hasActivity = computed(() => activity.value.some((d) => d.value > 0))
</script>

<template>
  <AccountSection :title="t('account.stats.title')" :subtitle="t('account.stats.subtitle')">
    <p v-if="loading" class="type-small text-muted">{{ t('common.loading') }}</p>
    <p v-else-if="error" class="type-small text-danger">{{ t('common.error') }}</p>

    <Stack v-else gap="xl">
      <Grid :min="140" gap="sm">
        <StatCard :label="t('account.stats.total')" :value="total" />
        <StatCard :label="t('account.stats.completed')" :value="completed" accent />
        <StatCard :label="t('account.stats.active')" :value="active" />
        <StatCard :label="t('account.stats.completionRate')" :value="rate + '%'" />
      </Grid>

      <Stack gap="md">
        <h3 class="type-h3">{{ t('account.stats.activity') }}</h3>
        <BarChart v-if="hasActivity" :data="activity" />
        <p v-else class="type-small text-muted">{{ t('account.stats.noData') }}</p>
      </Stack>
    </Stack>
  </AccountSection>
</template>
