<script setup lang="ts">
import { computed, onMounted, ref, watchEffect } from 'vue'
import {
  IconDoorExit,
  IconEdit,
  IconLanguage,
  IconSun,
  IconTrash,
  IconPlus,
  IconCheck,
  IconX,
} from '@tabler/icons-vue'
import { useRoute } from 'vue-router'

interface ITodo {
  id: number
  title: string
  description: string
  isDone: boolean
}

const route = useRoute()

const total = computed(() => todoList.value.length)
const counter = computed(() => todoList.value.filter((todo) => todo.isDone).length)

const inputName = ref('')
const inputDesc = ref('')
const todoList = ref<ITodo[]>([])
const isEditing = ref<number | null>(null)

const addTodo = () => {
  const newTodo = {
    id: Date.now(),
    title: inputName.value,
    description: inputDesc.value,
    isDone: false,
  }

  todoList.value.unshift(newTodo)
  inputName.value = ''
  inputDesc.value = ''
}

onMounted(() => {
  const save = localStorage.getItem('todos')
  if (save) {
    todoList.value = JSON.parse(save)
  }
})

const isDisabledBtn = ref(true)

const editIsDisabledBtn = () => {
  if (inputDesc.value.length >= 3 && inputName.value.length >= 3) {
    isDisabledBtn.value = false
  } else {
    isDisabledBtn.value = true
  }
}

watchEffect(editIsDisabledBtn)
watchEffect(() => {
  localStorage.setItem('todos', JSON.stringify(todoList.value))
})

const deleteTodo = (id: number) => {
  todoList.value = todoList.value.filter((t) => t.id !== id)
}

const editItemTodo = (id: number) => {
  isEditing.value = isEditing.value === id ? null : id
}

const progressPercentage = computed(() => {
  if (total.value === 0) return 0
  return Math.round((counter.value / total.value) * 100)
})
</script>

<template>
  <div class="app">
    <div class="background-gradient"></div>

    <header class="header">
      <div class="logo-section">
        <div class="logo-circle">
          <IconCheck :size="28" :stroke="2.5" />
        </div>
        <h1 class="app-title">TaskMaster</h1>
      </div>

      <div class="header-actions">
        <button class="icon-btn" title="Language">
          <IconLanguage :size="20" />
        </button>
        <button class="icon-btn" title="Theme">
          <IconSun :size="20" />
        </button>
        <button class="icon-btn" title="Logout">
          <IconDoorExit :size="20" />
        </button>
      </div>
    </header>

    <main class="main-content">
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
            <span class="progress-text" v-if="progressPercentage > 10"
              >{{ progressPercentage }}%</span
            >
          </div>
        </div>

        <p class="stats-description">{{ counter }} of {{ total }} tasks completed</p>
      </div>

      <div class="add-task-card">
        <h3 class="card-title">Add New Task</h3>

        <form @submit.prevent="addTodo" class="task-form">
          <div class="form-group">
            <input type="text" v-model="inputName" placeholder="Task title..." class="form-input" />
          </div>

          <div class="form-group">
            <textarea
              v-model="inputDesc"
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

      <div class="tasks-section">
        <h3 class="section-title">Your Tasks</h3>

        <transition-group name="list" tag="div" class="tasks-list">
          <div
            v-for="(todo, index) in todoList"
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
                <button @click="isEditing = null" class="btn-action btn-save">
                  <IconCheck :size="18" />
                </button>
                <button @click="isEditing = null" class="btn-action btn-cancel">
                  <IconX :size="18" />
                </button>
              </template>

              <template v-else>
                <button @click="editItemTodo(todo.id)" class="btn-action btn-edit">
                  <IconEdit :size="18" />
                </button>
                <button @click="deleteTodo(todo.id)" class="btn-action btn-delete">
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
    </main>
  </div>
</template>

<style scoped>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

.app {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  font-family:
    'Inter',
    -apple-system,
    BlinkMacSystemFont,
    'Segoe UI',
    system-ui,
    sans-serif;
  color: #1a202c;
  padding: 20px;
  position: relative;
  overflow-x: hidden;
}

.background-gradient {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background:
    radial-gradient(circle at 20% 50%, rgba(120, 119, 198, 0.3), transparent 50%),
    radial-gradient(circle at 80% 80%, rgba(252, 231, 243, 0.3), transparent 50%);
  pointer-events: none;
  z-index: 0;
}

.header {
  max-width: 800px;
  margin: 0 auto 40px;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(20px);
  padding: 20px 30px;
  border-radius: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
  position: relative;
  z-index: 1;
}

.logo-section {
  display: flex;
  align-items: center;
  gap: 15px;
}

.logo-circle {
  width: 50px;
  height: 50px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 15px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
}

.app-title {
  font-size: 28px;
  font-weight: 700;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.icon-btn {
  width: 40px;
  height: 40px;
  border: none;
  background: rgba(102, 126, 234, 0.1);
  border-radius: 12px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #667eea;
  transition: all 0.3s ease;
}

.icon-btn:hover {
  background: rgba(102, 126, 234, 0.2);
  transform: translateY(-2px);
}

.main-content {
  max-width: 800px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 25px;
  position: relative;
  z-index: 1;
}

.stats-card {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(20px);
  padding: 30px;
  border-radius: 20px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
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
  color: #2d3748;
}

.stats-counter {
  display: flex;
  align-items: baseline;
  gap: 5px;
  font-weight: 700;
}

.counter-number {
  font-size: 32px;
  color: #667eea;
}

.counter-divider {
  font-size: 24px;
  color: #cbd5e0;
}

.counter-total {
  font-size: 24px;
  color: #a0aec0;
}

.progress-bar {
  height: 12px;
  background: #e2e8f0;
  border-radius: 100px;
  overflow: hidden;
  position: relative;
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
  color: #718096;
  font-size: 14px;
}

.add-task-card {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(20px);
  padding: 30px;
  border-radius: 20px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
}

.card-title {
  font-size: 18px;
  font-weight: 600;
  color: #2d3748;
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
  border: 2px solid #e2e8f0;
  border-radius: 12px;
  font-size: 15px;
  font-family: inherit;
  transition: all 0.3s ease;
  background: white;
}

.form-input:focus,
.form-textarea:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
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
  border-radius: 12px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
}

.btn-add:hover:not(.btn-disabled) {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
}

.btn-disabled {
  opacity: 0.5;
  cursor: not-allowed;
  transform: none !important;
}

.tasks-section {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(20px);
  padding: 30px;
  border-radius: 20px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  color: #2d3748;
  margin-bottom: 20px;
}

.tasks-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.task-item {
  background: #f7fafc;
  padding: 20px;
  border-radius: 16px;
  display: flex;
  gap: 15px;
  align-items: flex-start;
  transition: all 0.3s ease;
  border: 2px solid transparent;
}

.task-item:hover {
  background: white;
  border-color: #e2e8f0;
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
  border: 2px solid #cbd5e0;
  border-radius: 8px;
  display: block;
  cursor: pointer;
  position: relative;
  transition: all 0.3s ease;
}

.checkbox-input:checked + .checkbox-label {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-color: #667eea;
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
  color: #2d3748;
  margin-bottom: 6px;
  word-wrap: break-word;
}

.task-done .task-title {
  text-decoration: line-through;
}

.task-description {
  font-size: 14px;
  color: #718096;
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
  border: 2px solid #667eea;
  border-radius: 10px;
  font-size: 14px;
  font-family: inherit;
  margin-bottom: 10px;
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
  border-radius: 10px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.btn-edit {
  background: rgba(102, 126, 234, 0.1);
  color: #667eea;
}

.btn-edit:hover {
  background: rgba(102, 126, 234, 0.2);
  transform: scale(1.05);
}

.btn-delete {
  background: rgba(245, 101, 101, 0.1);
  color: #f56565;
}

.btn-delete:hover {
  background: rgba(245, 101, 101, 0.2);
  transform: scale(1.05);
}

.btn-save {
  background: rgba(72, 187, 120, 0.1);
  color: #48bb78;
}

.btn-save:hover {
  background: rgba(72, 187, 120, 0.2);
  transform: scale(1.05);
}

.btn-cancel {
  background: rgba(160, 174, 192, 0.1);
  color: #a0aec0;
}

.btn-cancel:hover {
  background: rgba(160, 174, 192, 0.2);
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
  color: #2d3748;
  margin-bottom: 8px;
}

.empty-state p {
  color: #718096;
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
  .app {
    padding: 15px;
  }

  .header {
    padding: 15px 20px;
  }

  .app-title {
    font-size: 22px;
  }

  .stats-card,
  .add-task-card,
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
