<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import Card from '@/ui/Card.vue'
import Stack from '@/ui/Stack.vue'
import FormField from '@/ui/FormField.vue'
import DateTimeField from '@/ui/DateTimeField.vue'
import PrioritySelect from '@/ui/PrioritySelect.vue'
import TagPicker from '@/ui/TagPicker.vue'
import Button from '@/ui/Button.vue'
import IconButton from '@/ui/IconButton.vue'
import Icon from '@/ui/Icon.vue'
import type { ITag } from '../types/interfaces/todo'

interface AddTodoForm {
  inputTitle: string
  inputDesc: string
  inputDue: string | null
  inputPriority: string
  inputTags: ITag[]
}

const props = defineProps<{
  modelValue: AddTodoForm
  isDisabledBtn: boolean
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: AddTodoForm): void
  (e: 'add-todo'): void
  (e: 'close'): void
}>()

const { t } = useI18n()

const patch = (part: Partial<AddTodoForm>) => emit('update:modelValue', { ...props.modelValue, ...part })

const title = computed({ get: () => props.modelValue.inputTitle, set: (v: string) => patch({ inputTitle: v }) })
const desc = computed({ get: () => props.modelValue.inputDesc, set: (v: string) => patch({ inputDesc: v }) })
const due = computed({ get: () => props.modelValue.inputDue, set: (v: string | null) => patch({ inputDue: v }) })
const priority = computed({
  get: () => props.modelValue.inputPriority,
  set: (v: string) => patch({ inputPriority: v }),
})
const tags = computed({
  get: () => props.modelValue.inputTags,
  set: (v: ITag[]) => patch({ inputTags: v }),
})

const priorityLabels = computed(() => ({
  low: t('todos.priorityLow'),
  normal: t('todos.priorityNormal'),
  high: t('todos.priorityHigh'),
}))
</script>

<template>
  <Card>
    <Stack gap="md">
      <Stack direction="row" justify="between" align="center">
        <h2 class="type-h2">{{ t('todos.addNew') }}</h2>
        <IconButton
          :label="t('common.cancel')"
          variant="accent-soft"
          size="sm"
          @click="emit('close')"
        >
          <Icon name="close" :size="18" />
        </IconButton>
      </Stack>

      <form @submit.prevent="emit('add-todo')">
        <Stack gap="sm">
          <FormField
            v-model="title"
            voice
            :voice-label="t('common.voiceInput')"
            :placeholder="t('todos.titlePlaceholder')"
          />
          <FormField
            v-model="desc"
            multiline
            :rows="3"
            voice
            :voice-label="t('common.voiceInput')"
            :placeholder="t('todos.descPlaceholder')"
          />
          <DateTimeField v-model="due" :label="t('todos.dueDate')" :clear-label="t('common.clear')" />
          <Stack gap="xs">
            <span class="type-small text-secondary">{{ t('todos.priority') }}</span>
            <PrioritySelect v-model="priority" :labels="priorityLabels" />
          </Stack>
          <Stack gap="xs">
            <span class="type-small text-secondary">{{ t('todos.tags') }}</span>
            <TagPicker v-model="tags" :placeholder="t('todos.addTagPlaceholder')" />
          </Stack>
          <div>
            <Button type="submit" :disabled="isDisabledBtn">
              <Icon name="plus" :size="18" />
              <span>{{ t('todos.addTask') }}</span>
            </Button>
          </div>
        </Stack>
      </form>
    </Stack>
  </Card>
</template>
