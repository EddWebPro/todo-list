<script setup lang="ts">
import { computed } from 'vue'
import { RouterView } from 'vue-router'
import { useI18n } from 'vue-i18n'
import Page from '@/ui/Page.vue'
import Stack from '@/ui/Stack.vue'
import PageHeader from '@/ui/PageHeader.vue'
import TwoPane from '@/ui/TwoPane.vue'
import NavTabs from '@/ui/NavTabs.vue'
import type { IconName } from '@/ui/icons/registry'

const { t } = useI18n()

const navItems = computed<{ to: { name: string }; label: string; icon: IconName }[]>(() => [
  { to: { name: 'account-profile' }, label: t('account.nav.profile'), icon: 'user' },
  { to: { name: 'account-stats' }, label: t('account.nav.statistics'), icon: 'chart-bar' },
  { to: { name: 'account-settings' }, label: t('account.nav.settings'), icon: 'settings' },
  { to: { name: 'account-security' }, label: t('account.nav.security'), icon: 'shield-lock' },
])
</script>

<template>
  <Page>
    <Stack gap="lg">
      <PageHeader :title="t('account.title')" />
      <TwoPane>
        <template #aside>
          <NavTabs :items="navItems" />
        </template>
        <RouterView />
      </TwoPane>
    </Stack>
  </Page>
</template>
