<script setup lang="ts">
/**
 * Dev-only component inspector overlay.
 *
 * Walks the LIVE Vue instance tree of the target app, draws an outlined box +
 * name label around every rendered component, and colour-codes design-system
 * PRIMITIVES (anything from src/ui/) apart from regular COMPONENTS (pages,
 * shared, page-sections). Toggle with the floating button or Alt+Shift+H.
 * (Alt+Shift+D is taken by the built-in vite-plugin-vue-devtools.)
 *
 * It is mounted as its OWN Vue app (see ./index.ts) and is therefore never part
 * of the target tree — it cannot inspect itself, and it is dropped from prod
 * builds because main.ts only imports it behind `import.meta.env.DEV`.
 *
 * This file lives under src/devtools/ which the frontend-guard exempts: an
 * inspector legitimately needs raw colours/px, just like tests and stories.
 */
import { ref, shallowRef, computed, onMounted, onBeforeUnmount } from 'vue'
import type { App } from 'vue'

const props = defineProps<{ targetApp: App }>()

type Kind = 'primitive' | 'component'

interface Box {
  id: number
  name: string
  kind: Kind
  file: string
  top: number
  left: number
  width: number
  height: number
}

const active = ref(false)
const filter = ref<'all' | Kind>('all')
const boxes = shallowRef<Box[]>([])
const hoverId = ref<number | null>(null)

// element -> box id, rebuilt each scan, used for hover hit-testing
let elementIndex: Array<{ el: Element; id: number }> = []
let rafId = 0

/* ---- tree walking ------------------------------------------------------- */

function rootInstance(): any {
  // `_instance` is the root component instance Vue stores on the app (dev).
  return (props.targetApp as unknown as { _instance?: unknown })._instance ?? null
}

function metaOf(inst: any) {
  const t = inst?.type ?? {}
  const file: string = t.__file ?? ''
  let name: string = t.__name || t.name || ''
  if (!name && file) name = (file.split('/').pop() || '').replace(/\.\w+$/, '')
  // Primitive == defined under the UI layer (src/ui/…)
  const isPrimitive = /\/src\/ui\//.test(file)
  return { name, file, isPrimitive, hasFile: !!file }
}

// Push every child component INSTANCE found directly inside a vnode subtree.
function collectChildInstances(vnode: any, out: any[]) {
  if (!vnode || typeof vnode !== 'object') return
  if (vnode.component) {
    out.push(vnode.component)
    return // the child's own output lives in its subTree — visited separately
  }
  const ch = vnode.children
  if (Array.isArray(ch)) for (const c of ch) collectChildInstances(c, out)
}

// Collect the real DOM element(s) a vnode subtree renders to.
function collectEls(vnode: any, out: Element[]) {
  if (!vnode || typeof vnode !== 'object') return
  const el = vnode.el
  if (el && el.nodeType === 1) {
    out.push(el as Element)
    return
  }
  // fragment root: el is an anchor text node, gather the children's elements
  const ch = vnode.children
  if (Array.isArray(ch)) for (const c of ch) collectEls(c, out)
}

/* ---- scanning ----------------------------------------------------------- */

function scan() {
  const root = rootInstance()
  if (!root) {
    boxes.value = []
    elementIndex = []
    return
  }

  const result: Box[] = []
  const index: Array<{ el: Element; id: number }> = []
  const stack: any[] = [root]
  let id = 0

  while (stack.length) {
    const inst = stack.pop()
    if (!inst) continue
    collectChildInstances(inst.subTree, stack)

    const m = metaOf(inst)
    if (!m.hasFile) continue // skip framework internals (RouterView, Transition…)

    const kind: Kind = m.isPrimitive ? 'primitive' : 'component'
    if (filter.value !== 'all' && filter.value !== kind) continue

    const els: Element[] = []
    collectEls(inst.subTree, els)
    if (!els.length) continue

    let top = Infinity
    let left = Infinity
    let right = -Infinity
    let bottom = -Infinity
    for (const el of els) {
      const r = (el as HTMLElement).getBoundingClientRect()
      if (r.width === 0 && r.height === 0) continue
      top = Math.min(top, r.top)
      left = Math.min(left, r.left)
      right = Math.max(right, r.right)
      bottom = Math.max(bottom, r.bottom)
    }
    if (!isFinite(top)) continue

    const boxId = id++
    result.push({
      id: boxId,
      name: m.name || 'Anonymous',
      kind,
      file: m.file,
      top,
      left,
      width: right - left,
      height: bottom - top,
    })
    for (const el of els) index.push({ el, id: boxId })
  }

  boxes.value = result
  elementIndex = index
}

function loop() {
  if (!active.value) return
  scan()
  rafId = requestAnimationFrame(loop)
}

function start() {
  active.value = true
  loop()
}

function stop() {
  active.value = false
  cancelAnimationFrame(rafId)
  boxes.value = []
  hoverId.value = null
}

function toggle() {
  active.value ? stop() : start()
}

/* ---- interaction -------------------------------------------------------- */

function onKey(e: KeyboardEvent) {
  if (e.altKey && e.shiftKey && (e.key === 'H' || e.key === 'h')) {
    e.preventDefault()
    toggle()
  } else if (e.key === 'Escape' && active.value) {
    stop()
  }
}

function onMove(e: MouseEvent) {
  if (!active.value) return
  let node = document.elementFromPoint(e.clientX, e.clientY) as Element | null
  let found: number | null = null
  while (node) {
    const hit = elementIndex.find((x) => x.el === node)
    if (hit) {
      found = hit.id
      break
    }
    node = node.parentElement
  }
  hoverId.value = found
}

const winW = ref(typeof window !== 'undefined' ? window.innerWidth : 1024)
function onResize() {
  winW.value = window.innerWidth
}

onMounted(() => {
  window.addEventListener('keydown', onKey)
  window.addEventListener('mousemove', onMove, true)
  window.addEventListener('resize', onResize)
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey)
  window.removeEventListener('mousemove', onMove, true)
  window.removeEventListener('resize', onResize)
  cancelAnimationFrame(rafId)
})

/* ---- derived view state ------------------------------------------------- */

const counts = computed(() => {
  let p = 0
  let c = 0
  for (const b of boxes.value) b.kind === 'primitive' ? p++ : c++
  return { p, c }
})

const hovered = computed(() => boxes.value.find((b) => b.id === hoverId.value) ?? null)

function shortFile(f: string) {
  const i = f.indexOf('/src/')
  return i >= 0 ? f.slice(i + 1) : f
}

function boxStyle(b: Box) {
  return { top: b.top + 'px', left: b.left + 'px', width: b.width + 'px', height: b.height + 'px' }
}
function tooltipStyle(b: Box) {
  return { top: Math.max(8, b.top - 4) + 'px', left: Math.min(b.left, winW.value - 320) + 'px' }
}
</script>

<template>
  <!-- highlight overlay (non-interactive: clicks pass through to the app) -->
  <div v-if="active" class="dvi-overlay">
    <div
      v-for="b in boxes"
      :key="b.id"
      class="dvi-box"
      :class="[b.kind, { hovered: b.id === hoverId, dim: hoverId !== null && b.id !== hoverId }]"
      :style="boxStyle(b)"
    >
      <span class="dvi-label" :class="b.kind">{{ b.name }}</span>
    </div>

    <div v-if="hovered" class="dvi-tooltip" :class="hovered.kind" :style="tooltipStyle(hovered)">
      <span class="dvi-tip-name">{{ hovered.name }}</span>
      <span class="dvi-tip-kind" :class="hovered.kind">{{ hovered.kind }}</span>
      <code class="dvi-tip-file">{{ shortFile(hovered.file) }}</code>
    </div>
  </div>

  <!-- control panel -->
  <div class="dvi-panel">
    <button
      class="dvi-toggle"
      :class="{ on: active }"
      title="Toggle component inspector (Alt+Shift+H)"
      @click="toggle"
    >
      <span class="dvi-dot" />
      {{ active ? 'Inspecting' : 'Inspect' }}
    </button>

    <template v-if="active">
      <div class="dvi-seg">
        <button :class="{ sel: filter === 'all' }" @click="filter = 'all'">All</button>
        <button :class="{ sel: filter === 'primitive' }" @click="filter = 'primitive'">
          Primitives
        </button>
        <button :class="{ sel: filter === 'component' }" @click="filter = 'component'">
          Components
        </button>
      </div>
      <div class="dvi-legend">
        <span class="dvi-swatch primitive" />primitives&nbsp;{{ counts.p }}
        <span class="dvi-swatch component" />components&nbsp;{{ counts.c }}
      </div>
    </template>
  </div>
</template>

<style scoped>
/* primitive = teal/cyan, component = violet */
.dvi-overlay {
  position: fixed;
  inset: 0;
  z-index: 2147483000;
  pointer-events: none;
  font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace;
}

.dvi-box {
  position: absolute;
  border: 1px solid transparent;
  border-radius: 3px;
  transition: opacity 0.08s linear;
}
.dvi-box.primitive {
  border-color: rgba(20, 184, 166, 0.85);
  background: rgba(20, 184, 166, 0.07);
}
.dvi-box.component {
  border-color: rgba(139, 92, 246, 0.85);
  background: rgba(139, 92, 246, 0.07);
}
.dvi-box.dim {
  opacity: 0.35;
}
.dvi-box.hovered {
  border-width: 2px;
  box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.25);
}
.dvi-box.hovered.primitive {
  background: rgba(20, 184, 166, 0.16);
}
.dvi-box.hovered.component {
  background: rgba(139, 92, 246, 0.16);
}

.dvi-label {
  position: absolute;
  top: 0;
  left: 0;
  transform: translateY(-100%);
  padding: 1px 5px;
  font-size: 10px;
  line-height: 1.4;
  font-weight: 600;
  white-space: nowrap;
  color: #fff;
  border-radius: 3px 3px 3px 0;
  pointer-events: none;
}
.dvi-label.primitive {
  background: #0d9488;
}
.dvi-label.component {
  background: #7c3aed;
}

.dvi-tooltip {
  position: absolute;
  transform: translateY(-100%);
  display: flex;
  align-items: center;
  gap: 8px;
  max-width: 320px;
  padding: 4px 8px;
  border-radius: 6px;
  background: #0f172a;
  color: #e2e8f0;
  font-size: 11px;
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.4);
}
.dvi-tooltip.primitive {
  border-left: 3px solid #14b8a6;
}
.dvi-tooltip.component {
  border-left: 3px solid #8b5cf6;
}
.dvi-tip-name {
  font-weight: 700;
}
.dvi-tip-kind {
  text-transform: uppercase;
  letter-spacing: 0.04em;
  font-size: 9px;
  padding: 1px 5px;
  border-radius: 999px;
  color: #fff;
}
.dvi-tip-kind.primitive {
  background: #0d9488;
}
.dvi-tip-kind.component {
  background: #7c3aed;
}
.dvi-tip-file {
  opacity: 0.7;
  font-family: ui-monospace, monospace;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.dvi-panel {
  position: fixed;
  right: 16px;
  bottom: 16px;
  z-index: 2147483001;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
  font-family: ui-monospace, 'SF Mono', Menlo, Consolas, monospace;
}

.dvi-toggle {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 8px 14px;
  border: 1px solid rgba(148, 163, 184, 0.35);
  border-radius: 999px;
  background: #0f172a;
  color: #e2e8f0;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.35);
}
.dvi-toggle:hover {
  border-color: rgba(148, 163, 184, 0.6);
}
.dvi-toggle.on {
  background: #1e293b;
  border-color: #14b8a6;
}
.dvi-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #64748b;
}
.dvi-toggle.on .dvi-dot {
  background: #14b8a6;
  box-shadow: 0 0 8px #14b8a6;
}

.dvi-seg {
  display: inline-flex;
  padding: 3px;
  border-radius: 999px;
  background: #0f172a;
  border: 1px solid rgba(148, 163, 184, 0.25);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3);
}
.dvi-seg button {
  padding: 4px 10px;
  border: none;
  border-radius: 999px;
  background: transparent;
  color: #94a3b8;
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
}
.dvi-seg button.sel {
  background: #334155;
  color: #fff;
}

.dvi-legend {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  border-radius: 8px;
  background: #0f172a;
  border: 1px solid rgba(148, 163, 184, 0.25);
  color: #cbd5e1;
  font-size: 10px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3);
}
.dvi-swatch {
  width: 10px;
  height: 10px;
  border-radius: 2px;
  margin-left: 4px;
}
.dvi-swatch.primitive {
  background: #14b8a6;
}
.dvi-swatch.component {
  background: #8b5cf6;
}
</style>
