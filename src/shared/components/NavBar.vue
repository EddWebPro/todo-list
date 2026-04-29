<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink } from 'vue-router'
import { IconMenu2, IconX } from '@tabler/icons-vue'
import horizontalItems from '@/navigation/horizontal/index'
import verticalItems from '@/navigation/vertical/index'

const isMenuOpen = ref(false)
const toggleMenu = () => {
  isMenuOpen.value = !isMenuOpen.value
}
const closeMenu = () => {
  isMenuOpen.value = false
}
</script>

<template>
  <nav>
    <div class="nav-desktop">
      <RouterLink v-for="item in horizontalItems" :key="item.title" :to="item.to" class="nav-btn">
        {{ item.title }}
      </RouterLink>
    </div>

    <button class="burger-btn" @click="toggleMenu">
      <IconMenu2 v-if="!isMenuOpen" :size="24" />
      <IconX v-else :size="24" />
    </button>

    <Transition name="menu">
      <div v-if="isMenuOpen" class="mobile-menu-overlay" @click="closeMenu">
        <div class="mobile-menu" @click.stop>
          <RouterLink
            v-for="item in verticalItems"
            :key="item.title"
            :to="item.to"
            class="mobile-nav-btn"
            @click="closeMenu"
          >
            {{ item.title }}
          </RouterLink>
        </div>
      </div>
    </Transition>
  </nav>
</template>

<style scoped>
nav {
  display: flex;
  align-items: center;
}

.nav-desktop {
  display: flex;
  gap: 8px;
  align-items: center;
}

.nav-btn {
  padding: 14px 25px;
  border-radius: var(--radius-md);
  font-size: var(--font-size-md);
  font-weight: 500;
  color: var(--color-accent);
  background: var(--color-accent-soft);
  text-decoration: none;
  transition: all 0.3s ease;
}

.nav-btn:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-sm);
}

.nav-btn.router-link-active {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.burger-btn {
  display: none;
  width: 44px;
  height: 44px;
  border: none;
  background: var(--color-accent-soft);
  color: var(--color-accent);
  border-radius: var(--radius-md);
  cursor: pointer;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.burger-btn:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-sm);
}

.mobile-menu-overlay {
  display: none;
}

@media (max-width: 768px) {
  .nav-desktop {
    display: none;
  }

  .burger-btn {
    display: flex;
  }

  .mobile-menu-overlay {
    display: block;
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.5);
    z-index: 9999;
  }

  .mobile-menu {
    position: absolute;
    top: 80px;
    right: 20px;
    background: var(--color-surface);
    border-radius: var(--radius-lg);
    padding: 16px;
    box-shadow: var(--shadow);
    display: flex;
    flex-direction: column;
    gap: 8px;
    min-width: 200px;
  }

  .mobile-nav-btn {
    padding: 12px 16px;
    border-radius: var(--radius-md);
    font-size: 15px;
    font-weight: 500;
    color: var(--color-text-primary);
    background: var(--color-accent-soft);
    text-decoration: none;
    transition: all 0.3s ease;
  }

  .mobile-nav-btn.router-link-active {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
  }

  .mobile-nav-btn:active {
    transform: scale(0.98);
  }
}

.menu-enter-active,
.menu-leave-active {
  transition: opacity 0.3s ease;
}

.menu-enter-from,
.menu-leave-to {
  opacity: 0;
}

.menu-enter-active .mobile-menu,
.menu-leave-active .mobile-menu {
  transition: transform 0.3s ease;
}

.menu-enter-from .mobile-menu {
  transform: translateY(-20px);
}

.menu-leave-to .mobile-menu {
  transform: translateY(-20px);
}
</style>
