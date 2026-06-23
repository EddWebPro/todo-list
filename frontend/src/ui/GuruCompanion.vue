<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import GuruMark from './GuruMark.vue'
import Icon from './Icon.vue'
import { useMediaQuery } from '@/shared/composables/useMediaQuery'
import { useSpeechToText } from '@/shared/composables/useSpeechToText'
import { matchHelp, type GuruHelpEntry } from './guruHelp'

// A draggable guru companion + tiny assistant: carry it anywhere, click it to
// ask a question, and it answers and points you to the right spot on the page.
const SIZE = 76
const MARGIN = 24
const STORAGE = 'guru:pos'

const { t, tm, rt, locale } = useI18n()
const router = useRouter()
const route = useRoute()
const {
  supported: speechSupported,
  listening,
  start: startSpeech,
  stop: stopSpeech,
} = useSpeechToText()
const SPEECH_LANG: Record<string, string> = { ru: 'ru-RU', en: 'en-US', kk: 'kk-KZ' }

const pos = ref({ x: 0, y: 0 }) // rendered top-left (viewport-fixed px)
const anchor = { x: 0, y: 0 } // home it wanders around
const dragging = ref(false)
const gliding = ref(false)
const hovering = ref(false)
const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)')

const open = ref(false)
const question = ref('')
const answer = ref('')
const inputEl = ref<HTMLInputElement>()

const suggestions = computed<string[]>(() => {
  const raw = tm('guru.suggestions') as unknown
  return Array.isArray(raw) ? raw.map((s) => rt(s as string)) : []
})
const bubbleBelow = computed(() => pos.value.y < 190)
const bubbleAlignLeft = computed(() => pos.value.x < window.innerWidth / 2)

let dragOffset = { x: 0, y: 0 }
let downAt = { x: 0, y: 0 }
let pointerId: number | null = null
let moved = false
let wanderTimer: number | undefined
let highlightEl: HTMLElement | null = null
let highlightTimer: number | undefined

function clamp(x: number, y: number) {
  return {
    x: Math.max(0, Math.min(window.innerWidth - SIZE, x)),
    y: Math.max(0, Math.min(window.innerHeight - SIZE, y)),
  }
}
function setHome(x: number, y: number) {
  const c = clamp(x, y)
  pos.value = c
  anchor.x = c.x
  anchor.y = c.y
}
function save() {
  localStorage.setItem(STORAGE, JSON.stringify({ x: anchor.x, y: anchor.y }))
}
function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE) || 'null')
    if (raw && typeof raw.x === 'number' && typeof raw.y === 'number') {
      setHome(raw.x, raw.y)
      return
    }
  } catch {
    /* ignore */
  }
  setHome(window.innerWidth - SIZE - MARGIN, window.innerHeight - SIZE - MARGIN)
}

function onDown(e: PointerEvent) {
  dragging.value = true
  gliding.value = false
  moved = false
  downAt = { x: e.clientX, y: e.clientY }
  pointerId = e.pointerId
  dragOffset = { x: e.clientX - pos.value.x, y: e.clientY - pos.value.y }
  ;(e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId)
}
function onMove(e: PointerEvent) {
  if (!dragging.value || e.pointerId !== pointerId) return
  if (Math.abs(e.clientX - downAt.x) > 4 || Math.abs(e.clientY - downAt.y) > 4) moved = true
  pos.value = clamp(e.clientX - dragOffset.x, e.clientY - dragOffset.y)
}
async function onUp(e: PointerEvent) {
  if (e.pointerId !== pointerId) return
  dragging.value = false
  pointerId = null
  if (moved) {
    setHome(pos.value.x, pos.value.y)
    save()
  } else {
    // a tap (no real drag) toggles the assistant bubble
    open.value = !open.value
    if (open.value) {
      await nextTick()
      inputEl.value?.focus()
    }
  }
}

function clearHighlight() {
  if (highlightEl) {
    highlightEl.classList.remove('guru-highlight')
    highlightEl = null
  }
  if (highlightTimer) window.clearTimeout(highlightTimer)
}
// poll for an element that may mount a moment after a route change
function waitForEl(selector: string, attempts = 24): Promise<HTMLElement | null> {
  return new Promise((resolve) => {
    const tick = (n: number) => {
      const el = document.querySelector(selector) as HTMLElement | null
      if (el || n <= 0) return resolve(el)
      window.setTimeout(() => tick(n - 1), 80)
    }
    tick(attempts)
  })
}

function highlight(el: HTMLElement) {
  el.scrollIntoView({ behavior: reduceMotion.value ? 'auto' : 'smooth', block: 'center' })
  window.setTimeout(() => {
    const r = el.getBoundingClientRect()
    if (!reduceMotion.value) {
      gliding.value = true
      window.setTimeout(() => (gliding.value = false), 1700)
    }
    setHome(r.left + r.width / 2 - SIZE / 2, r.top - SIZE - 8)
    save()
    clearHighlight()
    el.classList.add('guru-highlight')
    highlightEl = el
    highlightTimer = window.setTimeout(clearHighlight, 3600)
  }, 350)
}

// navigate to the page that holds the answer first, so the guru works from any
// page (incl. the home page), then point at the element once it has mounted
async function navigateAndPoint(entry: GuruHelpEntry) {
  if (entry.route && route.name !== entry.route) {
    try {
      await router.push({ name: entry.route })
    } catch {
      /* duplicate/aborted navigation — ignore */
    }
    await nextTick()
  }
  if (!entry.target) return
  const el = await waitForEl(entry.target)
  if (el) highlight(el)
}

async function ask() {
  const q = question.value.trim()
  if (!q) return
  const entry = matchHelp(q)
  if (!entry) {
    answer.value = t('guru.notFound')
    return
  }
  answer.value = t(`guru.answers.${entry.id}`)
  await navigateAndPoint(entry)
}
function askSuggestion(s: string) {
  question.value = s
  ask()
}

// voice search: dictate the question, then answer/navigate automatically
function dictateSearch() {
  if (listening.value) {
    stopSpeech()
    return
  }
  startSpeech(SPEECH_LANG[locale.value] ?? 'en-US', (text) => {
    question.value = text
    ask()
  })
}

function wander() {
  if (dragging.value || hovering.value || open.value || reduceMotion.value) return
  const r = 34
  gliding.value = true
  pos.value = clamp(anchor.x + (Math.random() - 0.5) * 2 * r, anchor.y + (Math.random() - 0.5) * 2 * r)
  window.setTimeout(() => (gliding.value = false), 1700)
}

const onResize = () => setHome(pos.value.x, pos.value.y)
const onKey = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && open.value) open.value = false
}

onMounted(() => {
  load()
  window.addEventListener('resize', onResize)
  document.addEventListener('keydown', onKey)
  wanderTimer = window.setInterval(wander, 5500)
})
onUnmounted(() => {
  window.removeEventListener('resize', onResize)
  document.removeEventListener('keydown', onKey)
  if (wanderTimer) window.clearInterval(wanderTimer)
  clearHighlight()
  stopSpeech()
})
</script>

<template>
  <div
    class="companion"
    :class="{ gliding }"
    :style="{ left: `${pos.x}px`, top: `${pos.y}px`, width: `${SIZE}px`, height: `${SIZE}px` }"
  >
    <Transition name="bubble">
      <div
        v-if="open"
        class="bubble"
        :class="{ below: bubbleBelow, 'align-left': bubbleAlignLeft }"
        @pointerdown.stop
      >
        <div class="bubble-head">
          <span class="bubble-greeting">{{ t('guru.greeting') }}</span>
          <button type="button" class="bubble-close" :aria-label="t('guru.close')" @click="open = false">
            <Icon name="close" :size="16" />
          </button>
        </div>

        <p v-if="answer" class="bubble-answer">{{ answer }}</p>

        <form class="bubble-form" @submit.prevent="ask">
          <input
            ref="inputEl"
            v-model="question"
            class="bubble-input"
            type="text"
            :placeholder="t('guru.placeholder')"
          />
          <button
            v-if="speechSupported"
            type="button"
            class="bubble-mic"
            :class="{ listening }"
            :aria-label="t('common.voiceInput')"
            :title="t('common.voiceInput')"
            @click="dictateSearch"
          >
            <Icon name="microphone" :size="18" />
          </button>
          <button type="submit" class="bubble-send" :disabled="!question.trim()" :aria-label="t('guru.ask')">
            <Icon name="arrow-right" :size="18" />
          </button>
        </form>

        <div v-if="suggestions.length" class="bubble-chips">
          <button
            v-for="s in suggestions"
            :key="s"
            type="button"
            class="bubble-chip"
            @click="askSuggestion(s)"
          >
            {{ s }}
          </button>
        </div>
      </div>
    </Transition>

    <div
      class="companion-body"
      :class="{ dragging }"
      @pointerdown="onDown"
      @pointermove="onMove"
      @pointerup="onUp"
      @pointercancel="onUp"
      @pointerenter="hovering = true"
      @pointerleave="hovering = false"
      @dragstart.prevent
    >
      <GuruMark :size="SIZE" />
    </div>
  </div>
</template>

<style scoped>
.companion {
  position: fixed;
  z-index: var(--z-overlay);
}
.companion.gliding {
  transition:
    left 1.6s cubic-bezier(0.45, 0, 0.55, 1),
    top 1.6s cubic-bezier(0.45, 0, 0.55, 1);
}
.companion-body {
  width: 100%;
  height: 100%;
  cursor: grab;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
  filter: drop-shadow(0 6px 10px rgba(16, 24, 40, 0.22));
  animation: guru-bob 3.4s ease-in-out infinite;
  transition: transform var(--transition-fast);
}
.companion-body.dragging {
  cursor: grabbing;
  animation: none;
  transform: scale(1.1);
}
.companion-body :deep(img) {
  -webkit-user-drag: none;
  pointer-events: none;
}
@keyframes guru-bob {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-7px);
  }
}

.bubble {
  position: absolute;
  bottom: calc(100% + 14px);
  right: 0;
  width: 280px;
  max-width: calc(100vw - 2 * var(--space-4));
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  padding: var(--space-4);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
}
.bubble.below {
  bottom: auto;
  top: calc(100% + 14px);
}
.bubble.align-left {
  right: auto;
  left: 0;
}
.bubble-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
}
.bubble-greeting {
  font-size: var(--font-md);
  font-weight: var(--weight-semibold);
  color: var(--color-text-primary);
}
.bubble-close {
  display: inline-flex;
  border: none;
  background: none;
  padding: 0;
  color: var(--color-text-muted);
  cursor: pointer;
  transition: color var(--transition-fast);
}
.bubble-close:hover {
  color: var(--color-text-primary);
}
.bubble-answer {
  font-size: var(--font-sm);
  line-height: var(--line-normal);
  color: var(--color-text-secondary);
}
.bubble-form {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}
.bubble-input {
  flex: 1;
  min-width: 0;
  padding: var(--space-2) var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  font-size: var(--font-sm);
  background: var(--color-surface-2);
  color: var(--color-text-primary);
}
.bubble-input:focus {
  outline: none;
  border-color: var(--color-accent);
  box-shadow: var(--focus-ring);
}
.bubble-send {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--control-md);
  height: var(--control-md);
  flex-shrink: 0;
  border: none;
  border-radius: var(--radius-md);
  background: var(--color-accent);
  color: var(--accent-contrast);
  cursor: pointer;
  transition: opacity var(--transition-fast);
}
.bubble-send:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.bubble-mic {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--control-md);
  height: var(--control-md);
  flex-shrink: 0;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface-2);
  color: var(--color-text-secondary);
  cursor: pointer;
  transition:
    color var(--transition-fast),
    border-color var(--transition-fast),
    background var(--transition-fast);
}
.bubble-mic:hover {
  color: var(--color-accent);
  border-color: var(--color-accent);
}
.bubble-mic.listening {
  color: var(--accent-contrast);
  background: var(--color-danger);
  border-color: var(--color-danger);
  animation: bubble-mic-pulse 1s ease-in-out infinite;
}
@keyframes bubble-mic-pulse {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}
.bubble-chips {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}
.bubble-chip {
  padding: var(--space-1) var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-full);
  background: var(--color-surface-2);
  color: var(--color-text-secondary);
  font-size: var(--font-xs);
  cursor: pointer;
  transition:
    border-color var(--transition-fast),
    color var(--transition-fast);
}
.bubble-chip:hover {
  border-color: var(--color-accent);
  color: var(--color-accent);
}

.bubble-enter-active,
.bubble-leave-active {
  transition:
    opacity var(--transition-fast),
    transform var(--transition-fast);
}
.bubble-enter-from,
.bubble-leave-to {
  opacity: 0;
  transform: translateY(6px);
}

@media (prefers-reduced-motion: reduce) {
  .companion-body {
    animation: none;
  }
  .companion.gliding {
    transition: none;
  }
}
</style>
