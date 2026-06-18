<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import AppHeader from '@/shared/components/AppHeader.vue'
import AppSidebar from '@/shared/components/AppSidebar.vue'
import Toaster from '@/ui/Toaster.vue'
import GuruCompanion from '@/ui/GuruCompanion.vue'
import { useAuth } from '@/shared/composables/useAuth'
import { useReminders } from '@/shared/composables/useReminders'

const route = useRoute()
const { isAuthenticated } = useAuth()

const isAppLayout = computed(() => route.meta.layout !== 'auth')
const showSidebar = computed(() => isAppLayout.value && isAuthenticated.value)

// start the app-wide due-date reminder checker (no-op until the user enables it)
onMounted(useReminders().start)
</script>

<template>
  <div class="app-shell">
    <AppHeader v-if="isAppLayout" />

    <div class="app-body" :class="{ 'with-sidebar': showSidebar }">
      <AppSidebar v-if="showSidebar" class="app-sidebar" />
      <main class="app-main">
        <RouterView />
      </main>
    </div>

    <Toaster />
    <GuruCompanion v-if="isAuthenticated" />
  </div>
</template>

<style scoped>
.app-shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}
.app-body {
  flex: 1;
  min-height: 0;
}
.app-main {
  min-width: 0;
  /* safety net: a stray wide child can never push the page sideways */
  overflow-x: clip;
}

/* one centred grid shared with the header: [sidebar | content], so the sidebar's
   left edge and the content's right edge line up with the header's edges */
.app-body.with-sidebar {
  width: 100%;
  max-width: var(--shell-max);
  margin-inline: auto;
  padding-inline: var(--space-4);
  display: grid;
  grid-template-columns: var(--sidebar-width) minmax(0, 1fr);
  gap: var(--space-6);
  align-items: start;
}

/* the sidebar is desktop-only — on narrow screens nav collapses to the header burger */
@media (max-width: 768px) {
  .app-body.with-sidebar {
    grid-template-columns: minmax(0, 1fr);
  }
  .app-sidebar {
    display: none;
  }
}
</style>
