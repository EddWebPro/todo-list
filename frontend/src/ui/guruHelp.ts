// Local "knowledge base" for the guru assistant. Each entry has language-agnostic
// keyword stems (matched as substrings against the lowercased question), an i18n
// answer key (`guru.answers.<id>`), an optional `route` the answer lives on (the
// guru navigates there first), and an optional CSS selector to point at.
export interface GuruHelpEntry {
  id: string
  keywords: string[]
  route?: string
  target?: string
}

export const GURU_HELP: GuruHelpEntry[] = [
  {
    id: 'add',
    keywords: ['добав', 'созда', 'нов', 'add', 'creat', 'new task', 'жаңа', 'қос', 'тапсырма қос'],
    route: 'todos',
    target: '[data-help="add"]',
  },
  {
    id: 'due',
    keywords: ['срок', 'дедлайн', 'дата', 'когда', 'due', 'deadline', 'date', 'мерзім'],
    route: 'todos',
    target: '[data-help="add"]',
  },
  {
    id: 'priority',
    keywords: ['важн', 'приоритет', 'priority', 'important', 'маңызд'],
    route: 'todos',
    target: '[data-help="add"]',
  },
  {
    id: 'tags',
    keywords: ['тег', 'метк', 'tag', 'label', 'категор', 'тегтер'],
    route: 'todos',
    target: '[data-help="filters"]',
  },
  {
    id: 'subtasks',
    keywords: ['подзадач', 'шаг', 'subtask', 'step', 'ішкі тапсырма'],
    route: 'todos',
  },
  {
    id: 'search',
    keywords: ['найти', 'поиск', 'искать', 'фильтр', 'search', 'find', 'filter', 'сүзгі', 'izde'],
    route: 'todos',
    target: '[data-help="filters"]',
  },
  {
    id: 'sort',
    keywords: ['сортир', 'упорядоч', 'sort', 'order by', 'сұрыпт'],
    route: 'todos',
    target: '[data-help="sort"]',
  },
  {
    id: 'view',
    keywords: ['колон', 'доск', 'канбан', 'board', 'column', 'kanban', 'вид', 'трекер', 'баған'],
    route: 'todos',
    target: '[data-help="view"]',
  },
  {
    id: 'reorder',
    keywords: ['перетащ', 'перенос', 'перестав', 'порядок задач', 'drag', 'reorder', 'сүйре'],
    route: 'todos',
  },
  {
    id: 'reminders',
    keywords: ['напомин', 'уведомл', 'notif', 'remind', 'alert', 'ескерт', 'хабарл'],
    target: '[data-help="account"]',
  },
  {
    id: 'theme',
    keywords: ['тема', 'тему', 'темн', 'тёмн', 'светл', 'theme', 'dark', 'light', 'түн', 'жарық'],
    target: '[data-help="theme"]',
  },
  {
    id: 'language',
    keywords: ['язык', 'language', 'lang', 'тіл', 'казах', 'қазақ', 'англ', 'english', 'русск'],
    target: '[data-help="language"]',
  },
  {
    id: 'account',
    keywords: [
      'аккаунт',
      'профиль',
      'account',
      'profile',
      'настройк',
      'setting',
      'кабинет',
      'парол',
      'password',
      'бапта',
    ],
    target: '[data-help="account"]',
  },
  { id: 'delete', keywords: ['удал', 'delete', 'remov', 'жою'], route: 'todos' },
]

/** Pick the best-matching help entry for a free-text question, or null. */
export function matchHelp(question: string): GuruHelpEntry | null {
  const q = question.toLowerCase()
  let best: GuruHelpEntry | null = null
  let bestScore = 0
  for (const entry of GURU_HELP) {
    let score = 0
    for (const k of entry.keywords) if (q.includes(k)) score++
    if (score > bestScore) {
      bestScore = score
      best = entry
    }
  }
  return bestScore > 0 ? best : null
}
