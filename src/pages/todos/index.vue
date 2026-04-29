<script setup lang="ts">
import { computed, onMounted, ref, watch, watchEffect } from 'vue'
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
import type { ITodo } from './types/interfaces/todo'
import ProgressTodos from './components/ProgressTodos.vue'
import AddTodos from './components/AddTodos.vue'
import YourTasksTodos from './components/YourTasksTodos.vue'

const inputTitle = ref('')
const inputDesc = ref('')
const todoList = ref<ITodo[]>([])
const isEditing = ref<number | null>(null)

const total = computed(() => todoList.value.length)
const counter = computed(() => todoList.value.filter((todo) => todo.isDone).length)

const addTodo = () => {
  const newTodo = {
    id: Date.now(),
    title: inputTitle.value,
    description: inputDesc.value,
    isDone: false,
  }

  todoList.value.unshift(newTodo)
  inputTitle.value = ''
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
  if (inputDesc.value.length >= 3 && inputTitle.value.length >= 3) {
    isDisabledBtn.value = false
  } else {
    isDisabledBtn.value = true
  }
}

watchEffect(editIsDisabledBtn)
watch(
  () => todoList.value,
  () => {
    localStorage.setItem('todos', JSON.stringify(todoList.value))
  },
  { deep: true },
)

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

const inputData = computed({
  get: () => ({
    inputTitle: inputTitle.value,
    inputDesc: inputDesc.value,
  }),
  set: (val: { inputTitle: string; inputDesc: string }) => {
    inputTitle.value = val.inputTitle
    inputDesc.value = val.inputDesc
  },
})
</script>

<template>
  <div class="app">
    <h2 style="text-align: center; margin: 20px 0">Your Todos Guru</h2>

    <main class="main-content">
      <ProgressTodos :counter="counter" :total="total" :progressPercentage="progressPercentage" />

      <AddTodos v-model="inputData" @add-todo="addTodo" :isDisabledBtn="isDisabledBtn" />

      <YourTasksTodos
        :todoList="todoList"
        v-model:isEditing="isEditing"
        @delete-todo="deleteTodo"
        @edit-todo="editItemTodo"
      />
    </main>
  </div>
</template>

<style scoped>
.main-content {
  max-width: 850px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 25px;
  position: relative;
  z-index: 1;
  padding: var(--spacing-lg);
}
</style>
