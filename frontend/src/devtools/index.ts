import { createApp, h } from 'vue'
import type { App } from 'vue'
import DevInspector from './DevInspector.vue'

/**
 * Mount the component inspector as a SEPARATE Vue app appended to <body>, so it
 * lives outside the target tree (it never highlights its own overlay) and adds
 * nothing to the app's own component graph. Call only in dev — see main.ts.
 */
export function mountDevInspector(targetApp: App) {
  if (document.getElementById('dev-inspector-root')) return
  const host = document.createElement('div')
  host.id = 'dev-inspector-root'
  document.body.appendChild(host)

  createApp({ render: () => h(DevInspector, { targetApp }) }).mount(host)
}
