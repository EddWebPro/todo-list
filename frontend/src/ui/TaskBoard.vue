<script setup lang="ts" generic="T extends { id: number }">
import { ref, watch } from 'vue'
import draggable from 'vuedraggable'
import Icon from './Icon.vue'

export interface BoardColumn {
  key: string
  label: string
  tone?: 'danger' | 'accent' | 'neutral' | 'success'
}

const props = withDefaults(
  defineProps<{
    columns: BoardColumn[]
    items: Record<string, T[]>
    group?: string
    reorderColumns?: boolean
    disabled?: boolean
  }>(),
  { group: 'task-board', reorderColumns: true, disabled: false },
)

const emit = defineEmits<{
  // post-drag state: every column with its items in their new order
  (e: 'card-change', payload: { columns: { key: string; ids: number[] }[] }): void
  (e: 'columns-reorder', keys: string[]): void
}>()

defineSlots<{
  card(props: { item: T; columnKey: string }): unknown
  empty(props: { columnKey: string }): unknown
}>()

type LocalColumn = BoardColumn & { items: T[] }
const cols = ref<LocalColumn[]>([])
// vuedraggable mutates `cols` during a drag; suppress the prop→local rebuild
// until the gesture settles so it doesn't fight the in-flight move
let dragging = false

function rebuild() {
  cols.value = props.columns.map((c) => ({ ...c, items: [...(props.items[c.key] ?? [])] }))
}
watch(
  () => [props.columns, props.items] as const,
  () => {
    if (!dragging) rebuild()
  },
  { immediate: true, deep: true },
)

function snapshot() {
  return { columns: cols.value.map((c) => ({ key: c.key, ids: c.items.map((i) => i.id) })) }
}
function onCardEnd() {
  dragging = false
  emit('card-change', snapshot())
}
function onColumnEnd() {
  dragging = false
  emit(
    'columns-reorder',
    cols.value.map((c) => c.key),
  )
}
</script>

<template>
  <draggable
    v-model="cols"
    item-key="key"
    :group="{ name: `${group}-cols` }"
    :disabled="disabled || !reorderColumns"
    handle=".board-col-handle"
    :animation="180"
    class="board"
    @start="dragging = true"
    @end="onColumnEnd"
  >
    <template #item="{ element: col }">
      <section class="board-col" :class="col.tone ? `tone-${col.tone}` : undefined">
        <header class="board-col-head">
          <span v-if="reorderColumns" class="board-col-handle" aria-hidden="true">
            <Icon name="grip-vertical" :size="15" />
          </span>
          <span class="board-col-title">{{ col.label }}</span>
          <span class="board-col-count">{{ col.items.length }}</span>
        </header>

        <draggable
          v-model="col.items"
          item-key="id"
          :group="group"
          :disabled="disabled"
          :animation="180"
          ghost-class="board-ghost"
          filter=".board-no-drag"
          :prevent-on-filter="false"
          class="board-col-body"
          @start="dragging = true"
          @end="onCardEnd"
        >
          <template #item="{ element: item }">
            <div class="board-card">
              <slot name="card" :item="item" :column-key="col.key" />
            </div>
          </template>
          <template #footer>
            <p v-if="!col.items.length" class="board-col-empty">
              <slot name="empty" :column-key="col.key" />
            </p>
          </template>
        </draggable>
      </section>
    </template>
  </draggable>
</template>

<style scoped>
.board {
  display: flex;
  gap: var(--space-4);
  align-items: flex-start;
  overflow-x: auto;
  padding-bottom: var(--space-2);
}
.board-col {
  flex: 0 0 280px;
  max-width: 280px;
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  padding: var(--space-3);
  background: var(--color-surface-2);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
}
.board-col-head {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}
.board-col-handle {
  display: inline-flex;
  color: var(--color-text-muted);
  cursor: grab;
}
.board-col-handle:active {
  cursor: grabbing;
}
.board-col-title {
  flex: 1;
  min-width: 0;
  font-size: var(--font-sm);
  font-weight: var(--weight-semibold);
  color: var(--color-text-primary);
}
.board-col-count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 22px;
  height: 22px;
  padding: 0 var(--space-2);
  border-radius: var(--radius-full);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  font-size: var(--font-xs);
  font-weight: var(--weight-semibold);
  color: var(--color-text-secondary);
}
/* a thin accent rail per column tone */
.board-col.tone-danger {
  border-top: 3px solid var(--color-danger);
}
.board-col.tone-success {
  border-top: 3px solid var(--color-success);
}
.board-col.tone-accent {
  border-top: 3px solid var(--color-accent);
}
.board-col.tone-neutral {
  border-top: 3px solid var(--color-text-muted);
}
.board-col-body {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  min-height: 56px;
}
.board-card {
  padding: var(--space-3);
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-sm);
  cursor: grab;
}
.board-card:active {
  cursor: grabbing;
}
.board-card:hover {
  border-color: var(--color-accent);
}
.board-ghost {
  opacity: 0.4;
}
.board-col-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 56px;
  border: 1px dashed var(--color-border);
  border-radius: var(--radius-md);
  font-size: var(--font-xs);
  color: var(--color-text-muted);
}
</style>
