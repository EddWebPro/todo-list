<script setup lang="ts">
import { useTheme } from './shared/composables/useTheme'
import Header from '@/shared/components/Header.vue'
import NavBar from '@/shared/components/NavBar.vue'

const { theme, toggleTheme } = useTheme()
</script>

<template>
  <div>
    <Header
      style="position: sticky; top: 10px; z-index: 1000"
      @toggle-theme="toggleTheme"
      :current-theme="theme"
    >
      <template #nav>
        <NavBar />
      </template>
    </Header>

    <main>
      <RouterView />
    </main>
  </div>
</template>
