<script setup lang="ts">
import { isDoStatement } from 'typescript'
import { computed, onMounted, ref, watch, watchEffect } from 'vue'
import Notes from './components/Notes.vue'
import { useRouter } from 'vue-router'
import {
  IconDoorExit,
  IconEdit,
  IconGlobe,
  IconLanguage,
  IconSun,
  IconTrash,
} from '@tabler/icons-vue'

interface ITodo {
  id: number
  title: string
  description: string
  isDone: boolean
}

const router = useRouter()

const goToTodosId = (id: number) => {
  router.push({ name: 'todo-id', params: { id } })
}

const total = computed(() => todoList.value.length)
const counter = computed(() => todoList.value.filter((todo) => todo.isDone).length)

const inputName = ref('')
const inputDesc = ref('')
const todoList = ref<ITodo[]>([])

const addTodo = () => {
  const newTodo = {
    id: Date.now(),
    title: inputName.value,
    description: inputDesc.value,
    isDone: false,
  }

  todoList.value.push(newTodo)
  inputName.value = ''
  inputDesc.value = ''
}

onMounted(() => {
  const save = localStorage.getItem('todos')
  if (save) {
    todoList.value = JSON.parse(save)
  }
})

watch(
  todoList,
  (newVal) => {
    localStorage.setItem('todos', JSON.stringify(newVal))
  },
  { deep: true },
)

const isDisabledBtn = computed(() => {
  if (inputDesc.value.length >= 3 && inputName.value.length >= 3) {
    return false
  }
  return true
})

//==============================================================

// const isDisabledBtn = ref(true)

// watch([inputName, inputDesc], () => editIsDisabledBtn())

// const editIsDisabledBtn = () => {
//   if (inputDesc.value.length >= 3 && inputName.value.length >= 3) {
//     isDisabledBtn.value = false
//   } else {
//     isDisabledBtn.value = true
//   }
// }

//=============================================================

// const isDisabledBtn = ref(true)

// const editIsDisabledBtn = () => {
//   if (inputDesc.value.length >= 3 && inputName.value.length >= 3) {
//     isDisabledBtn.value = false
//   } else {
//     isDisabledBtn.value = true
//   }
// }

// watchEffect(editIsDisabledBtn)

const deleteTodo = (id: number) => {
  todoList.value = todoList.value.filter((t) => t.id !== id)
}

const isEditing = ref<number | null>(null)

const editItemTodo = (id: number) => {
  isEditing.value = isEditing.value === id ? null : id

  const item = todoList.value.find((t) => t.id === id)
  if (item) {
    return true
  }
  return false
}
</script>

<template>
  <div class="wrapper">
    <Notes>
      <template #header>
        <div class="header">
          <div class="header_logo">
            <a href="">
              <img src="./assets/images/todo_logo.png" alt="logo" width="40px" />
              <img src="./assets/images/guru.png" alt="logo" width="40px" />

              <img src="./assets/images/guru_logo.png" alt="logo" width="40px" />
            </a>
          </div>
          <div style="gap: 10px; display: flex; flex-direction: row">
            <IconLanguage class="exit-icon" />
            <IconSun class="exit-icon" />
            <router-link to="/src/todos/[id].vue"><IconDoorExit class="exit-icon" /></router-link>
          </div>
        </div>
      </template>
    </Notes>

    <section class="section-wrap">
      <div class="sec-counter">
        <h2>
          Todos Done <span class="counter">{{ counter }} / {{ total }}</span>
        </h2>
      </div>

      <form class="sec-form">
        <input type="text" v-model="inputName" placeholder="Title" />
        <input type="text" v-model="inputDesc" placeholder="Description" />
        <!-- <input type="text" :value="inputDesc" @change="inputDesc = $event.target.value" /> -->
        <button
          @click.prevent="addTodo()"
          type="submit"
          :disabled="isDisabledBtn"
          :class="{ 'sec-send-button': !isDisabledBtn }"
        >
          Добавить
        </button>
      </form>

      <span class="hr"></span>

      <div class="list">
        <ul class="list-todo">
          <li v-for="(todo, index) in todoList" :key="todo.id">
            <div>{{ index + 1 }}</div>

            <div>
              <input type="checkbox" v-model="todo.isDone" />
            </div>

            <div>
              <template v-if="isEditing === todo.id">
                <input type="text" v-model="todo.title" class="editInput" />
                <input type="text" v-model="todo.description" class="editInput" />
              </template>
              <template v-else>
                <h4 :class="{ done: todo.isDone }">
                  <span>{{ todo.title }}</span>
                </h4>
                <span style="font-size: 14px" :class="{ done: todo.isDone }">
                  {{ todo.description }}
                </span>
              </template>
            </div>

            <div
              class="delete-btn"
              style="
                margin-left: auto;
                display: flex;
                gap: 10px;
                flex-direction: column;
                justify-content: space-between;
              "
            >
              <div style="display: flex; flex-direction: row">
                <IconEdit
                  class="exit-icon"
                  style="margin-left: auto"
                  @click="editItemTodo(todo.id)"
                />
                <IconTrash class="exit-icon" @click="deleteTodo(todo.id)" />
              </div>

              <div style="margin-left: auto; display: flex; flex-direction: row">
                <button
                  class="btn-cancel"
                  v-if="isEditing === todo.id"
                  @click="isEditing = null"
                  style="margin-right: 10px; min-width: max-content"
                >
                  Отмена
                </button>
                <button
                  class="btn-save"
                  v-if="isEditing === todo.id"
                  @click="isEditing = null"
                  style="margin-right: 10px; min-width: max-content"
                >
                  Сохранить
                </button>
              </div>
            </div>
          </li>
        </ul>
      </div>
    </section>
  </div>
</template>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

.wrapper {
  min-height: 100vh;
  padding: 20px;
  color: #fff;
  font-family: Arial, sans-serif;
  background: linear-gradient(315deg, #4b4b4b 25%, #1ce793 /* ярко-зелёный акцент */);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.25);
  display: flex;
  flex-direction: column;
}

.header {
  display: flex;
  justify-content: space-around;
}

.section-wrap {
  margin-top: 20px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

.sec-counter {
  border: rgb(206, 77, 77) solid;
  border-radius: 30px;
  height: 10rem;
  margin-bottom: 20px;
  width: 400px;
  text-align: center;
  align-content: center;
}

.counter {
  border: #4b4b4b solid;
  background: #1ce793;
  border-radius: 50%;
  padding: 20px;
  color: rgb(206, 77, 77);
}

.sec-form {
  width: 400px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 5px;
}

.sec-form input {
  padding: 10px;
  border-radius: 10px;
  border: none;
  outline: none;
}

.sec-form button {
  padding: 10px;
  border-radius: 10px;
  border: none;
  outline: none;
  margin-top: 5px;
  background-color: #1ce793;
}
.sec-send-button:hover {
  cursor: pointer;
}
.sec-send-button:active {
  background-color: #4b4b4b;
}

.hr {
  margin-top: 20px;
  width: 30%;
  border-top: 1px solid rgb(206, 77, 77);
}

.list {
  margin-top: 20px;
  width: 400px;
}

.list li {
  border: 1px solid #4b4b4b;
  border-radius: 10px;
  list-style: none;
  padding: 10px;
  background: rgb(58, 86, 75);
  margin-bottom: 5px;
  display: flex;
  gap: 5px;
}

.list li div {
  word-break: break-word;
}

.list li div h4 {
  margin-bottom: 5px;
}

.exit-icon:hover {
  color: rgb(206, 77, 77);
  cursor: pointer;
}

.btn-cancel,
.btn-save {
  padding: 5px 10px;
  border: none;
  border-radius: 5px;
  cursor: pointer;
}

.btn-cancel {
  background-color: rgb(206, 77, 77);
  color: #fff;
}

.btn-save {
  background-color: #1ce793;
  color: #4b4b4b;
}

.editInput {
  margin-bottom: 5px;
  padding: 5px;
  border-radius: 5px;
  border: none;
  outline: none;
  width: 100%;
}

.list input[type='checkbox'] {
  appearance: none;
  width: 18px;
  height: 18px;
  border: 2px solid #1ce793;
  border-radius: 4px;
  background-color: transparent;
  cursor: pointer;
  position: relative;
  transition: all 0.2s ease;
}

.list input[type='checkbox']:checked {
  background-color: #1ce793;
  border-color: #1ce793;
}

.list input[type='checkbox']:checked::after {
  content: '✔';
  position: absolute;
  top: 0;
  left: 2px;
  font-size: 14px;
  color: #4b4b4b;
}

.done {
  text-decoration: line-through;
  color: gray;
}
</style>
