<script setup lang="ts">
import { computed, onUnmounted, useId } from 'vue'
import Icon from './Icon.vue'
import { useLocale } from '@/shared/composables/useLocale'
import { useSpeechToText } from '@/shared/composables/useSpeechToText'

const props = withDefaults(
  defineProps<{
    modelValue: string
    label?: string
    type?: string
    placeholder?: string
    disabled?: boolean
    multiline?: boolean
    rows?: number
    autocomplete?: string
    error?: string
    id?: string
    // opt-in microphone for voice dictation into this field
    voice?: boolean
    voiceLabel?: string
  }>(),
  { type: 'text', rows: 3, disabled: false, multiline: false, voice: false },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
}>()

const fieldId = props.id ?? useId()

const onInput = (event: Event) => {
  emit('update:modelValue', (event.target as HTMLInputElement | HTMLTextAreaElement).value)
}

// ── Voice dictation (browser SpeechRecognition; no AI, no network client) ────
const { locale } = useLocale()
const { supported, listening, start, stop } = useSpeechToText()
const showMic = computed(() => props.voice && supported)

const SPEECH_LANG: Record<string, string> = { ru: 'ru-RU', en: 'en-US', kk: 'kk-KZ' }

function dictate() {
  if (listening.value) {
    stop()
    return
  }
  start(SPEECH_LANG[locale.value] ?? 'en-US', (text) => {
    const base = props.modelValue.trim()
    emit('update:modelValue', base ? `${base} ${text}` : text)
  })
}

onUnmounted(stop)
</script>

<template>
  <div class="form-field">
    <label v-if="label" :for="fieldId" class="label">{{ label }}</label>

    <div class="control-wrap">
      <textarea
        v-if="multiline"
        :id="fieldId"
        class="control textarea"
        :class="{ 'has-mic': showMic }"
        :value="modelValue"
        :placeholder="placeholder"
        :disabled="disabled"
        :rows="rows"
        :autocomplete="autocomplete"
        @input="onInput"
      ></textarea>

      <input
        v-else
        :id="fieldId"
        class="control"
        :class="{ 'has-mic': showMic }"
        :type="type"
        :value="modelValue"
        :placeholder="placeholder"
        :disabled="disabled"
        :autocomplete="autocomplete"
        @input="onInput"
      />

      <button
        v-if="showMic"
        type="button"
        class="mic"
        :class="{ listening, area: multiline }"
        :aria-label="voiceLabel"
        :title="voiceLabel"
        @click="dictate"
      >
        <Icon name="microphone" :size="18" />
      </button>
    </div>

    <p v-if="error" class="error">{{ error }}</p>
  </div>
</template>

<style scoped>
.form-field {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  min-width: 0;
}
.label {
  font-size: var(--font-sm);
  font-weight: var(--weight-medium);
  color: var(--color-text-secondary);
}
.control-wrap {
  position: relative;
  display: flex;
}
.control {
  width: 100%;
  padding: var(--space-3) var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  font-size: var(--font-md);
  background: var(--color-surface-2);
  color: var(--color-text-primary);
  transition:
    border-color var(--transition-fast),
    box-shadow var(--transition-fast);
}
.control.has-mic {
  padding-right: calc(var(--space-3) + 34px);
}
.control::placeholder {
  color: var(--color-text-muted);
}
.control:focus {
  outline: none;
  border-color: var(--color-accent);
  box-shadow: var(--focus-ring);
}
.control:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
/* keep the field's own background on browser autofill — Chrome otherwise forces
   a white/yellow fill. The inset shadow paints over it; the long transition
   delays the native fill colour from ever showing. */
.control:-webkit-autofill,
.control:-webkit-autofill:hover,
.control:-webkit-autofill:focus,
.control:-webkit-autofill:active {
  -webkit-text-fill-color: var(--color-text-primary);
  -webkit-box-shadow: 0 0 0 1000px var(--color-surface-2) inset;
  caret-color: var(--color-text-primary);
  transition: background-color 9999s ease-in-out 0s;
}
.textarea {
  resize: vertical;
  min-height: 84px;
}
.mic {
  position: absolute;
  right: var(--space-2);
  top: 50%;
  transform: translateY(-50%);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border: none;
  border-radius: var(--radius-sm);
  background: none;
  color: var(--color-text-muted);
  cursor: pointer;
  transition:
    color var(--transition-fast),
    background var(--transition-fast);
}
.mic:hover {
  color: var(--color-accent);
  background: var(--color-surface);
}
.mic.area {
  top: var(--space-2);
  transform: none;
}
.mic.listening {
  color: var(--accent-contrast);
  background: var(--color-danger);
  animation: mic-pulse 1s ease-in-out infinite;
}
@keyframes mic-pulse {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}
.error {
  font-size: var(--font-sm);
  color: var(--color-danger);
}
</style>
