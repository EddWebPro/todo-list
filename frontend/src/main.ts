import { createApp } from 'vue'
import App from './App.vue'
import { router } from './router'
import { i18n } from './shared/i18n'
import { initAuth } from '@/shared/composables/useAuth'
import '@/shared/composables/useTheme' // initialise + apply theme before mount

import '@fontsource/inter/400.css'
import '@fontsource/inter/500.css'
import '@fontsource/inter/600.css'
import '@fontsource/inter/700.css'
import './shared/styles/index.css'

const app = createApp(App)
app.use(i18n)

// Validate the stored token (GET /auth/me) and populate auth state BEFORE the
// router is installed — installing the router kicks off the first navigation,
// and its guard must already see the correct auth state (otherwise a logged-in
// user is bounced to /login on every full reload).
async function bootstrap() {
  await initAuth()
  app.use(router)
  await router.isReady()
  app.mount('#app')

  // Dev-only component/primitive inspector overlay (Alt+Shift+D). The dynamic
  // import keeps it — and its styles — out of production builds entirely.
  if (import.meta.env.DEV) {
    const { mountDevInspector } = await import('./devtools')
    mountDevInspector(app)
  }
}
bootstrap()
