<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useI18n } from 'vue-i18n'
import Icon from '@/ui/Icon.vue'
import IconButton from '@/ui/IconButton.vue'
import verticalItems from '@/navigation/vertical/index'

const { t } = useI18n()

const isMenuOpen = ref(false)
const toggleMenu = () => {
  isMenuOpen.value = !isMenuOpen.value
}
const closeMenu = () => {
  isMenuOpen.value = false
}
</script>

<template>
  <nav class="nav">
    <div class="burger-wrap">
      <IconButton :label="t('nav.todos')" @click="toggleMenu">
        <Icon :name="isMenuOpen ? 'close' : 'menu'" :size="22" />
      </IconButton>
    </div>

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
            {{ t(item.title) }}
          </RouterLink>
        </div>
      </div>
    </Transition>
  </nav>
</template>

<style scoped>
.nav {
  display: flex;
  align-items: center;
}
.burger-wrap {
  display: none;
}
.mobile-menu-overlay {
  display: none;
}

@media (max-width: 768px) {
  .burger-wrap {
    display: block;
  }
  .mobile-menu-overlay {
    display: block;
    position: fixed;
    inset: 0;
    background: var(--color-overlay);
    z-index: var(--z-overlay);
  }
  .mobile-menu {
    position: absolute;
    top: 72px;
    right: var(--space-4);
    background: var(--color-surface);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    padding: var(--space-2);
    box-shadow: var(--shadow-lg);
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
    min-width: 200px;
  }
  .mobile-nav-btn {
    padding: var(--space-3) var(--space-4);
    border-radius: var(--radius-md);
    font-size: var(--font-md);
    font-weight: var(--weight-medium);
    color: var(--color-text-primary);
    transition: background var(--transition-fast);
  }
  .mobile-nav-btn:hover {
    background: var(--color-surface-2);
  }
  .mobile-nav-btn.router-link-active {
    background: var(--color-accent);
    color: var(--accent-contrast);
  }
}

.menu-enter-active,
.menu-leave-active {
  transition: opacity var(--transition-base);
}
.menu-enter-from,
.menu-leave-to {
  opacity: 0;
}
.menu-enter-active .mobile-menu,
.menu-leave-active .mobile-menu {
  transition: transform var(--transition-base);
}
.menu-enter-from .mobile-menu,
.menu-leave-to .mobile-menu {
  transform: translateY(-12px);
}
</style>
