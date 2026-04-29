<script setup lang="ts">
import { IconSun, IconMoon, IconLanguage, IconDoorExit } from '@tabler/icons-vue'
import NavBar from './NavBar.vue'

defineProps<{
  currentTheme: 'light' | 'dark'
}>()

const emit = defineEmits<{
  toggleTheme: []
}>()

const handleThemeToggle = () => {
  emit('toggleTheme')
}
</script>

<template>
  <header class="header">
    <div class="header-container">
      <div class="header_top">
        <div class="logo-section">
          <div class="logo-icon">
            <a href="">
              <img src="@/assets/images/todo_logo.png" alt="logo" width="40px" />
              <img src="@/assets/images/guru.png" alt="logo" width="40px" />

              <img src="@/assets/images/guru_logo.png" alt="logo" width="40px" />
            </a>
          </div>
        </div>

        <div class="header-actions">
          <button class="action-btn" title="Change Language">
            <IconLanguage :size="20" />
          </button>

          <button class="action-btn" title="Toggle Theme" @click="handleThemeToggle">
            <IconSun v-if="currentTheme === 'light'" :size="20" />
            <IconMoon v-else :size="20" />
          </button>

          <button class="action-btn logout-btn" title="Logout">
            <IconDoorExit :size="20" />
          </button>
        </div>
      </div>
      <div class="header_bot">
        <slot name="nav">
          <NavBar />
        </slot>
      </div>
    </div>
  </header>
</template>

<style scoped>
.header {
  width: 100%;
  margin-bottom: 30px;
}

.header-container {
  max-width: 1200px;
  margin: 0 auto;
  backdrop-filter: blur(20px);
  /* display: flex;
  justify-content: space-between; */
  /* align-items: center; */
  background: var(--color-surface);
  box-shadow: var(--shadow);
  border-radius: var(--radius-lg);
  padding: var(--spacing-sm);
}

.header_top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
  border-bottom: solid var(--color-accent-soft) 1px;
  padding-bottom: 10px;
}

.header_bot {
  margin-top: 10px;
  display: flex;
  justify-content: center;
  align-items: center;
}

.header-actions {
  display: flex;
  gap: 10px;
  align-items: center;
}

.action-btn {
  width: 44px;
  height: 44px;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
  background: var(--color-accent-soft);
  color: var(--color-accent);
  border-radius: var(--radius-md);
  position: relative;
  overflow: hidden;
}

.action-btn:hover {
  box-shadow: var(--shadow-sm);
}

.action-btn::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  width: 0;
  height: 0;
  border-radius: 50%;
  background: rgba(102, 126, 234, 0.2);
  transform: translate(-50%, -50%);
  transition:
    width 0.4s ease,
    height 0.4s ease;
}

.action-btn:hover::before {
  width: 100%;
  height: 100%;
}

.action-btn:hover {
  transform: translateY(-5px);
}

.action-btn:active {
  transform: translateY(0);
}

.logout-btn:hover {
  background: var(--color-danger-soft);
  color: var(--color-danger);
}

.logo-section {
  display: flex;
  align-items: center;
  gap: 15px;
}

.logo-icon {
  padding: 5px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 15px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  box-shadow: var(--shadow-sm);
  transition: transform 0.3s ease;
}

.logo-icon a {
  display: flex;
  align-items: center;
  justify-content: center;
}

.logo-icon a img {
  display: block;
}

.logo-icon:hover {
  transform: rotate(10deg) scale(1.2);
}

@media (max-width: 768px) {
  .header-container {
    padding: 15px 20px;
  }

  .logo-icon {
    padding: 5px;
  }

  .action-btn {
    width: 38px;
    height: 38px;
  }

  .header-actions {
    gap: 8px;
  }
}

@media (max-width: 480px) {
  .logo-section {
    gap: 10px;
  }
}
</style>
