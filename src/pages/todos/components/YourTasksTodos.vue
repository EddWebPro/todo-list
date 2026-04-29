<script setup lang="ts">
import { IconEdit, IconTrash, IconCheck, IconX } from '@tabler/icons-vue'
import type { ITodo } from '../types/interfaces/todo'

const props = defineProps<{
  todoList: ITodo[]
  isEditing: number | null
}>()

const emit = defineEmits<{
  (e: 'update:isEditing', value: number | null): void
  (e: 'delete-todo', id: number): void
  (e: 'edit-todo', id: number): void
}>()
</script>

<template>
  <div class="tasks-section">
    <h3 class="section-title">Your Tasks</h3>

    <transition-group name="list" tag="div" class="tasks-list">
      <div
        v-for="todo in todoList"
        :key="todo.id"
        class="task-item"
        :class="{ 'task-done': todo.isDone }"
      >
        <div class="task-checkbox">
          <input
            type="checkbox"
            :id="'todo-' + todo.id"
            v-model="todo.isDone"
            class="checkbox-input"
          />
          <label :for="'todo-' + todo.id" class="checkbox-label"></label>
        </div>

        <div class="task-content">
          <template v-if="isEditing === todo.id">
            <input type="text" v-model="todo.title" class="edit-input" placeholder="Title" />
            <textarea
              v-model="todo.description"
              class="edit-textarea"
              rows="2"
              placeholder="Description"
            ></textarea>
          </template>
          <template v-else>
            <h4 class="task-title">{{ todo.title }}</h4>
            <p class="task-description">{{ todo.description }}</p>
          </template>
        </div>

        <div class="task-actions">
          <template v-if="isEditing === todo.id">
            <button @click="emit('update:isEditing', null)" class="btn-action btn-save">
              <IconCheck :size="18" />
            </button>
            <button @click="emit('update:isEditing', null)" class="btn-action btn-cancel">
              <IconX :size="18" />
            </button>
          </template>
          <template v-else>
            <button @click="emit('edit-todo', todo.id)" class="btn-action btn-edit">
              <IconEdit :size="18" />
            </button>
            <button @click="emit('delete-todo', todo.id)" class="btn-action btn-delete">
              <IconTrash :size="18" />
            </button>
          </template>
        </div>
      </div>
    </transition-group>

    <div v-if="todoList.length === 0" class="empty-state">
      <div class="empty-icon">📝</div>
      <h3>No tasks yet</h3>
      <p>Add your first task to get started!</p>
    </div>
  </div>
</template>

<style scoped>
.tasks-section {
  background: var(--color-surface);
  backdrop-filter: blur(20px);
  padding: 30px;
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow);
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--color-text-primary);
  margin-bottom: 20px;
}

.tasks-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.task-item {
  background: var(--color-accent-soft);
  padding: 20px;
  border-radius: var(--radius-md);
  display: flex;
  gap: 15px;
  align-items: flex-start;
  transition: all 0.3s ease;
  border: 2px solid transparent;
}

.task-item:hover {
  background: var(--color-surface);
  border-color: var(--color-accent-soft);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
}

.task-done {
  opacity: 0.6;
}

.task-checkbox {
  flex-shrink: 0;
  padding-top: 2px;
}

.checkbox-input {
  display: none;
}

.checkbox-label {
  width: 24px;
  height: 24px;
  border: 2px solid var(--color-text-secondary);
  border-radius: 8px;
  display: block;
  cursor: pointer;
  position: relative;
  transition: all 0.3s ease;
}

.checkbox-input:checked + .checkbox-label {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-color: var(--color-accent);
}

.checkbox-input:checked + .checkbox-label::after {
  content: '✓';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: white;
  font-size: 14px;
  font-weight: bold;
}

.task-content {
  flex: 1;
  min-width: 0;
}

.task-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--color-text-primary);
  margin-bottom: 6px;
  word-wrap: break-word;
}

.task-done .task-title {
  text-decoration: line-through;
}

.task-description {
  font-size: 14px;
  color: var(--color-text-secondary);
  line-height: 1.5;
  word-wrap: break-word;
}

.task-done .task-description {
  text-decoration: line-through;
}

.edit-input,
.edit-textarea {
  width: 100%;
  padding: 10px 14px;
  border: 2px solid var(--color-accent);
  border-radius: var(--radius-sm);
  font-size: 14px;
  font-family: inherit;
  margin-bottom: 10px;
  background: var(--color-surface);
  color: var(--color-text-primary);
}

.edit-textarea {
  resize: vertical;
  min-height: 60px;
}

.task-actions {
  display: flex;
  gap: 8px;
  flex-shrink: 0;
}

.btn-action {
  width: 36px;
  height: 36px;
  border: none;
  border-radius: var(--radius-sm);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.btn-edit {
  background: var(--color-accent-soft);
  color: var(--color-accent);
}
.btn-edit:hover {
  opacity: 0.8;
  transform: scale(1.05);
}

.btn-delete {
  background: var(--color-danger-soft);
  color: var(--color-danger);
}
.btn-delete:hover {
  opacity: 0.8;
  transform: scale(1.05);
}

.btn-save {
  background: rgba(72, 187, 120, 0.1);
  color: #48bb78;
}
.btn-save:hover {
  opacity: 0.8;
  transform: scale(1.05);
}

.btn-cancel {
  background: var(--color-accent-soft);
  color: var(--color-text-secondary);
}
.btn-cancel:hover {
  opacity: 0.8;
  transform: scale(1.05);
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
}

.empty-icon {
  font-size: 64px;
  margin-bottom: 20px;
  opacity: 0.5;
}

.empty-state h3 {
  font-size: 20px;
  color: var(--color-text-primary);
  margin-bottom: 8px;
}

.empty-state p {
  color: var(--color-text-secondary);
  font-size: 14px;
}

.list-enter-active,
.list-leave-active {
  transition: all 0.4s ease;
}
.list-enter-from {
  opacity: 0;
  transform: translateY(-20px);
}
.list-leave-to {
  opacity: 0;
  transform: translateX(30px);
}
.list-move {
  transition: transform 0.4s ease;
}

@media (max-width: 768px) {
  .tasks-section {
    padding: 20px;
  }
  .task-item {
    flex-direction: column;
    gap: 12px;
  }
  .task-actions {
    width: 100%;
    justify-content: flex-end;
  }
}
</style>
