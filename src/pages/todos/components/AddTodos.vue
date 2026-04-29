<script setup lang="ts">
import { IconPlus } from '@tabler/icons-vue'
import { ref } from 'vue'

const props = defineProps<{
  modelValue: {
    inputTitle: string
    inputDesc: string
  }
  isDisabledBtn: boolean
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: { inputTitle: string; inputDesc: string }): void
  (e: 'add-todo'): void
}>()

const addTodo = () => {
  emit('add-todo')
}
</script>
<template>
  <div class="add-task-card">
    <h3 class="card-title">Add New Task</h3>

    <form @submit.prevent="addTodo" class="task-form">
      <div class="form-group">
        <input
          type="text"
          :value="props.modelValue.inputTitle"
          @input="
            emit('update:modelValue', {
              inputTitle: ($event.target as HTMLInputElement).value,
              inputDesc: props.modelValue.inputDesc,
            })
          "
          placeholder="Task title..."
          class="form-input"
        />
      </div>

      <div class="form-group">
        <textarea
          :value="props.modelValue.inputDesc"
          @input="
            emit('update:modelValue', {
              inputTitle: props.modelValue.inputTitle,
              inputDesc: ($event.target as HTMLTextAreaElement).value,
            })
          "
          placeholder="Task description..."
          class="form-textarea"
          rows="3"
        ></textarea>
      </div>

      <button
        type="submit"
        :disabled="isDisabledBtn"
        class="btn-add"
        :class="{ 'btn-disabled': isDisabledBtn }"
      >
        <IconPlus :size="20" />
        <span>Add Task</span>
      </button>
    </form>
  </div>
</template>

<style scoped>
.add-task-card {
  background: var(--color-surface);
  backdrop-filter: blur(20px);
  padding: 30px;
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow);
}

.card-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--color-text-primary);
  margin-bottom: 20px;
}

.task-form {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.form-group {
  display: flex;
  flex-direction: column;
}

.form-input,
.form-textarea {
  padding: 14px 18px;
  border: 2px solid var(--color-accent-soft);
  border-radius: var(--radius-md);
  font-size: 15px;
  font-family: inherit;
  transition: all 0.3s ease;
  background: var(--color-surface);
  color: var(--color-text-primary);
}

.form-input:focus,
.form-textarea:focus {
  outline: none;
  border-color: var(--color-accent);
  box-shadow: 0 0 0 3px var(--color-accent-soft);
}

.form-textarea {
  resize: vertical;
  min-height: 80px;
}

.btn-add {
  padding: 14px 24px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: var(--radius-md);
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: all 0.3s ease;
  box-shadow: var(--shadow-sm);
}

.btn-add:hover:not(.btn-disabled) {
  transform: translateY(-2px);
  box-shadow: var(--shadow);
}

.btn-disabled {
  opacity: 0.5;
  cursor: not-allowed;
  transform: none !important;
}
</style>
