<script setup lang="ts">
import { IconSun, IconMoon, IconLanguage, IconDoorExit } from '@tabler/icons-vue'

// Props
defineProps<{
  currentTheme: 'light' | 'dark'
}>()

// Events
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
      <!-- Logo Section -->
      <div class="logo-section">
        <div class="logo-icon">
          <a href="">
            <img src="@/assets/images/todo_logo.png" alt="logo" width="40px" />
            <img src="@/assets/images/guru.png" alt="logo" width="40px" />

            <img src="@/assets/images/guru_logo.png" alt="logo" width="40px" />
          </a>
        </div>
      </div>

      <!-- Actions -->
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
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(20px);
  padding: 20px 30px;
  border-radius: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
}

.theme-dark .header-container {
  background: rgba(45, 55, 72, 0.95);
}

/* Logo Section */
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
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
  transition: transform 0.3s ease;
}

.logo-icon a,
.logo-icon a img {
  display: block;
}

.logo-icon a {
  display: flex;
  align-items: center;
  justify-content: center;
}

.logo-icon:hover {
  transform: rotate(10deg) scale(1.2);
}

.logo-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.app-name {
  font-size: 24px;
  font-weight: 700;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  line-height: 1;
}

.theme-dark .app-name {
  background: linear-gradient(135deg, #8b9dff 0%, #9d78c4 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.app-tagline {
  font-size: 12px;
  color: #718096;
  font-weight: 500;
}

.theme-dark .app-tagline {
  color: #a0aec0;
}

/* Header Actions */
.header-actions {
  display: flex;
  gap: 10px;
  align-items: center;
}

.action-btn {
  width: 44px;
  height: 44px;
  border: none;
  background: rgba(102, 126, 234, 0.1);
  border-radius: 12px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #667eea;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.theme-dark .action-btn {
  background: rgba(139, 157, 255, 0.15);
  color: #8b9dff;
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
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
}

.action-btn:active {
  transform: translateY(0);
}

.logout-btn:hover {
  background: rgba(245, 101, 101, 0.1);
  color: #f56565;
}

.theme-dark .logout-btn:hover {
  background: rgba(252, 129, 129, 0.15);
  color: #fc8181;
}

/* Responsive */
@media (max-width: 768px) {
  .header-container {
    padding: 15px 20px;
  }

  .logo-icon {
    padding: 5px;
  }

  .logo-icon svg {
    width: 24px;
    height: 24px;
  }

  .app-name {
    font-size: 20px;
  }

  .app-tagline {
    font-size: 11px;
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
  .app-tagline {
    display: none;
  }

  .logo-section {
    gap: 10px;
  }
}
</style>
