import type { RouteLocationRaw } from 'vue-router'
import type { IconName } from '@/ui/icons/registry'

export interface NavItem {
  title: string // i18n key
  to: RouteLocationRaw
  icon?: IconName
}

export default [
  { title: 'nav.home', to: { name: 'home' }, icon: 'home' },
  { title: 'nav.todos', to: { name: 'todos' }, icon: 'checklist' },
  { title: 'nav.account', to: { name: 'account-profile' }, icon: 'user' },
] satisfies NavItem[]
