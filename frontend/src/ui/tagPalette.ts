// Fixed tag colour palette. Tags store a palette KEY (e.g. 'blue'); the chip
// renders a coloured dot from this map, so contrast stays fine in both themes.
export const TAG_COLORS = {
  gray: '#9ca3af',
  red: '#ef4444',
  amber: '#f59e0b',
  green: '#22c55e',
  teal: '#14b8a6',
  blue: '#3b82f6',
  violet: '#8b5cf6',
  pink: '#ec4899',
} as const

export type TagColor = keyof typeof TAG_COLORS

export const TAG_COLOR_KEYS = Object.keys(TAG_COLORS) as TagColor[]
