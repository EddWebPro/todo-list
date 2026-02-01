<script setup lang="ts">
import { ref, onMounted } from 'vue'
import Header from './components/Header.vue'
import Notes from './components/Notes.vue'

// Состояние приложения
const isLoading = ref(true)
const theme = ref<'light' | 'dark'>('light')

// Инициализация приложения
onMounted(() => {
  // Загрузка сохраненной темы
  const savedTheme = localStorage.getItem('theme')
  if (savedTheme) {
    theme.value = savedTheme as 'light' | 'dark'
  }

  // Имитация загрузки
  setTimeout(() => {
    isLoading.value = false
  }, 500)
})

// Переключение темы
const toggleTheme = () => {
  theme.value = theme.value === 'light' ? 'dark' : 'light'
  localStorage.setItem('theme', theme.value)
}
</script>

<template>
  <div class="app" :class="`theme-${theme}`">
    <!-- Loader -->
    <div v-if="isLoading" class="loader">
      <div class="spinner"></div>
      <p>Loading...</p>
    </div>

    <!-- Main App -->
    <div v-else class="app-container">
      <Header @toggle-theme="toggleTheme" :current-theme="theme" />

      <main class="main-content">
        <Notes />
      </main>

      <footer class="footer">
        <p>&copy; 2024 TaskMaster. Made with ❤️</p>
      </footer>
    </div>
  </div>
</template>

<style>
/* Global Styles */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family:
    'Inter',
    -apple-system,
    BlinkMacSystemFont,
    'Segoe UI',
    'Roboto',
    'Oxygen',
    'Ubuntu',
    'Cantarell',
    'Fira Sans',
    'Droid Sans',
    'Helvetica Neue',
    sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

/* App Container */
.app {
  min-height: 100vh;
  transition:
    background-color 0.3s ease,
    color 0.3s ease;
}

/* Light Theme */
.theme-light {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #1a202c;
}

/* Dark Theme */
.theme-dark {
  background: linear-gradient(135deg, #1a202c 0%, #2d3748 100%);
  color: #f7fafc;
}

/* Loader */
.loader {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  color: white;
}

.spinner {
  width: 50px;
  height: 50px;
  border: 4px solid rgba(255, 255, 255, 0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.loader p {
  margin-top: 20px;
  font-size: 18px;
  font-weight: 500;
}

/* App Container */
.app-container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  padding: 20px;
}

/* Main Content */
.main-content {
  flex: 1;
  max-width: 1200px;
  width: 100%;
  margin: 0 auto;
  padding: 20px 0;
}

/* Footer */
.footer {
  text-align: center;
  padding: 30px 20px;
  color: rgba(255, 255, 255, 0.8);
  font-size: 14px;
}

.theme-dark .footer {
  color: rgba(247, 250, 252, 0.6);
}

/* Responsive */
@media (max-width: 768px) {
  .app-container {
    padding: 15px;
  }

  .main-content {
    padding: 15px 0;
  }

  .footer {
    padding: 20px 15px;
    font-size: 12px;
  }
}

/* Scrollbar Styling */
::-webkit-scrollbar {
  width: 10px;
}

::-webkit-scrollbar-track {
  background: rgba(0, 0, 0, 0.1);
}

::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.3);
  border-radius: 5px;
}

::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.5);
}

.theme-dark ::-webkit-scrollbar-thumb {
  background: rgba(102, 126, 234, 0.4);
}

.theme-dark ::-webkit-scrollbar-thumb:hover {
  background: rgba(102, 126, 234, 0.6);
}
</style>
