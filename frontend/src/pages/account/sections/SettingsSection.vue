<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import AccountSection from '../components/AccountSection.vue'
import Stack from '@/ui/Stack.vue'
import SettingRow from '@/ui/SettingRow.vue'
import Divider from '@/ui/Divider.vue'
import SegmentedControl from '@/ui/SegmentedControl.vue'
import SelectMenu from '@/ui/SelectMenu.vue'
import type { IconName } from '@/ui/icons/registry'
import { useTheme, type Theme } from '@/shared/composables/useTheme'
import { useLocale } from '@/shared/composables/useLocale'
import { useReminders } from '@/shared/composables/useReminders'
import { LOCALES, type Locale } from '@/shared/i18n'

const { t } = useI18n()
const { theme, setTheme } = useTheme()
const { locale, setLocale } = useLocale()
const { enabled: remindersEnabled, setEnabled: setRemindersEnabled } = useReminders()

const themeValue = computed({
  get: () => theme.value as string,
  set: (v: string) => setTheme(v as Theme),
})
const localeValue = computed({
  get: () => locale.value as string,
  set: (v: string) => setLocale(v as Locale),
})
const remindersValue = computed({
  get: () => (remindersEnabled.value ? 'on' : 'off'),
  set: (v: string) => setRemindersEnabled(v === 'on'),
})

const themeOptions: { value: string; label: string; icon?: IconName }[] = [
  { value: 'light', label: t('account.settings.light'), icon: 'sun' },
  { value: 'dark', label: t('account.settings.dark'), icon: 'moon' },
]
const langOptions: { value: string; label: string }[] = LOCALES.map((l) => ({
  value: l.value,
  label: l.label,
}))
const onOffOptions: { value: string; label: string }[] = [
  { value: 'on', label: t('account.settings.on') },
  { value: 'off', label: t('account.settings.off') },
]
</script>

<template>
  <AccountSection :title="t('account.settings.title')" :subtitle="t('account.settings.subtitle')">
    <Stack gap="md">
      <SettingRow :label="t('account.settings.theme')">
        <SegmentedControl v-model="themeValue" :options="themeOptions" />
      </SettingRow>
      <Divider />
      <SettingRow :label="t('account.settings.language')">
        <SelectMenu
          :model-value="localeValue"
          :options="langOptions"
          @update:model-value="localeValue = $event"
        />
      </SettingRow>
      <Divider />
      <SettingRow
        :label="t('account.settings.notifications')"
        :hint="t('account.settings.notificationsHint')"
      >
        <SegmentedControl v-model="remindersValue" :options="onOffOptions" />
      </SettingRow>
    </Stack>
  </AccountSection>
</template>
