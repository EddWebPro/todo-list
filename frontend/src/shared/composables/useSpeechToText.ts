import { ref } from 'vue'

// Minimal typings for the Web Speech API (not in the DOM lib types). Browser
// support is Chrome/Edge (and Safari via the webkit prefix); Firefox has none.
interface SpeechAlternative {
  transcript: string
}
interface SpeechResultEvent {
  results: ArrayLike<ArrayLike<SpeechAlternative>>
}
interface SpeechRecognizer {
  lang: string
  continuous: boolean
  interimResults: boolean
  maxAlternatives: number
  onresult: ((e: SpeechResultEvent) => void) | null
  onend: (() => void) | null
  onerror: (() => void) | null
  start(): void
  stop(): void
  abort(): void
}
type RecognizerCtor = new () => SpeechRecognizer

function getRecognizerCtor(): RecognizerCtor | undefined {
  const w = window as unknown as {
    SpeechRecognition?: RecognizerCtor
    webkitSpeechRecognition?: RecognizerCtor
  }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition
}

/**
 * Dictation helper around the browser's SpeechRecognition. One recognizer per
 * caller; `supported` is false where the API is missing (e.g. Firefox), so the
 * UI can hide the mic and fall back to typing.
 */
export function useSpeechToText() {
  const Ctor = getRecognizerCtor()
  const supported = Boolean(Ctor)
  const listening = ref(false)
  let rec: SpeechRecognizer | null = null

  function stop() {
    if (rec) {
      try {
        rec.abort()
      } catch {
        /* ignore */
      }
      rec = null
    }
    listening.value = false
  }

  function start(lang: string, onText: (text: string) => void) {
    if (!Ctor) return
    stop()
    const r = new Ctor()
    rec = r
    r.lang = lang
    r.continuous = false
    r.interimResults = false
    r.maxAlternatives = 1
    r.onresult = (e) => {
      const text = e.results?.[0]?.[0]?.transcript?.trim()
      if (text) onText(text)
    }
    r.onend = () => {
      listening.value = false
      rec = null
    }
    r.onerror = () => {
      listening.value = false
      rec = null
    }
    listening.value = true
    try {
      r.start()
    } catch {
      listening.value = false
      rec = null
    }
  }

  return { supported, listening, start, stop }
}
