import { onMounted, onUnmounted, ref } from 'vue'

/** Reactive boolean for a CSS media query (e.g. '(max-width: 768px)'). */
export function useMediaQuery(query: string) {
  const matches = ref(false)
  let mql: MediaQueryList | null = null
  const update = () => {
    if (mql) matches.value = mql.matches
  }
  onMounted(() => {
    mql = window.matchMedia(query)
    update()
    mql.addEventListener('change', update)
  })
  onUnmounted(() => {
    mql?.removeEventListener('change', update)
  })
  return matches
}
