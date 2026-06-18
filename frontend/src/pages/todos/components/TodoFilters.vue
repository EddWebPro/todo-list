<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import Stack from '@/ui/Stack.vue'
import SearchField from '@/ui/SearchField.vue'
import FilterList from '@/ui/FilterList.vue'
import Collapsible from '@/ui/Collapsible.vue'
import Button from '@/ui/Button.vue'
import Icon from '@/ui/Icon.vue'
import { useTodos, type StatusFilter, type PriorityFilter } from '../composables/useTodos'
import { useTags } from '@/shared/composables/useTags'

const { t } = useI18n()
const { statusFilter, priorityFilter, tagFilter, search, counts, hasActiveFilters, resetFilters } =
  useTodos()
const { tags } = useTags()

const statusOptions = computed(() => [
  { value: 'all', label: t('todos.filterAll'), count: counts.value.all },
  { value: 'active', label: t('todos.filterActive'), count: counts.value.active },
  { value: 'done', label: t('todos.filterDone'), count: counts.value.done },
])

const priorityOptions = computed(() => [
  { value: 'all', label: t('todos.filterAll'), count: counts.value.all },
  { value: 'high', label: t('todos.priorityHigh'), count: counts.value.high },
  { value: 'normal', label: t('todos.priorityNormal'), count: counts.value.normal },
  { value: 'low', label: t('todos.priorityLow'), count: counts.value.low },
])

const tagOptions = computed(() => [
  { value: 'all', label: t('todos.filterAll'), count: counts.value.all },
  ...tags.value.map((tag) => ({
    value: String(tag.id),
    label: tag.name,
    count: counts.value.byTag[tag.id] ?? 0,
  })),
])
</script>

<template>
  <Stack gap="md">
    <SearchField
      v-model="search"
      :placeholder="t('todos.searchPlaceholder')"
      :clear-label="t('common.clear')"
    />
    <Button v-if="hasActiveFilters" color="ghost" block @click="resetFilters">
      <Icon name="close" :size="16" />
      <span>{{ t('todos.resetFilters') }}</span>
    </Button>
    <Collapsible :label="t('todos.status')">
      <FilterList
        :model-value="statusFilter"
        :options="statusOptions"
        @update:model-value="statusFilter = $event as StatusFilter"
      />
    </Collapsible>
    <Collapsible :label="t('todos.priority')">
      <FilterList
        :model-value="priorityFilter"
        :options="priorityOptions"
        @update:model-value="priorityFilter = $event as PriorityFilter"
      />
    </Collapsible>
    <Collapsible v-if="tags.length" :label="t('todos.tags')">
      <FilterList
        :model-value="tagFilter === 'all' ? 'all' : String(tagFilter)"
        :options="tagOptions"
        @update:model-value="tagFilter = $event === 'all' ? 'all' : Number($event)"
      />
    </Collapsible>
  </Stack>
</template>
