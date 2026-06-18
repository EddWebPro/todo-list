import { ref, watch } from 'vue'
import * as api from '@/api/tags'
import { useAuth } from './useAuth'
import { TAG_COLOR_KEYS } from '@/ui/tagPalette'
import type { ITag } from '@/pages/todos/types/interfaces/todo'

// module-level singleton — the picker, the chips and the sidebar filter all
// read the same tag list
const { currentUser } = useAuth()
const tags = ref<ITag[]>([])
let started = false

async function reload() {
  if (!currentUser.value) {
    tags.value = []
    return
  }
  try {
    tags.value = await api.listTags()
  } catch {
    /* non-critical: leave the current list */
  }
}

/** Create a tag (or reuse one with the same name); auto-assigns a palette colour. */
async function create(name: string): Promise<ITag | null> {
  const trimmed = name.trim()
  if (!trimmed) return null
  try {
    const color = TAG_COLOR_KEYS[tags.value.length % TAG_COLOR_KEYS.length]
    const tag = await api.createTag({ name: trimmed, color })
    if (!tags.value.some((t) => t.id === tag.id)) tags.value.push(tag)
    return tag
  } catch {
    return null
  }
}

async function remove(id: number) {
  const prev = tags.value.slice()
  tags.value = tags.value.filter((t) => t.id !== id)
  try {
    await api.deleteTag(id)
  } catch {
    tags.value = prev
  }
}

export function useTags() {
  if (!started) {
    started = true
    watch(currentUser, reload, { immediate: true })
  }
  return { tags, reload, create, remove }
}
