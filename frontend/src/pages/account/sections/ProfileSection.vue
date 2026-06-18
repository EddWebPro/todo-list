<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import AccountSection from '../components/AccountSection.vue'
import AvatarUploader from '../components/AvatarUploader.vue'
import Stack from '@/ui/Stack.vue'
import FormField from '@/ui/FormField.vue'
import Button from '@/ui/Button.vue'
import { useAuth } from '@/shared/composables/useAuth'

const { t, locale } = useI18n()
const { currentUser, updateProfile } = useAuth()

const name = ref(currentUser.value?.name ?? '')
const email = ref(currentUser.value?.email ?? '')
const editing = ref(false)
const saved = ref(false)

watch(currentUser, (user) => {
  if (user) {
    name.value = user.name
    email.value = user.email
  }
})

const memberSince = computed(() => {
  if (!currentUser.value) return ''
  const date = new Date(currentUser.value.createdAt)
  return new Intl.DateTimeFormat(locale.value, { dateStyle: 'long' }).format(date)
})

const startEdit = () => {
  editing.value = true
  saved.value = false
}

const cancel = () => {
  editing.value = false
  if (currentUser.value) {
    name.value = currentUser.value.name
    email.value = currentUser.value.email
  }
}

const save = async () => {
  await updateProfile({ name: name.value, email: email.value })
  editing.value = false
  saved.value = true
}

const onAvatar = async (value: string | null) => {
  await updateProfile({ avatar: value })
}
</script>

<template>
  <AccountSection
    v-if="currentUser"
    :title="t('account.profile.title')"
    :subtitle="t('account.profile.subtitle')"
  >
    <Stack gap="lg">
      <AvatarUploader :name="currentUser.name" :avatar="currentUser.avatar" @update="onAvatar" />

      <Stack gap="md">
        <FormField v-model="name" :label="t('account.profile.name')" :disabled="!editing" />
        <FormField
          v-model="email"
          type="email"
          :label="t('account.profile.email')"
          :disabled="!editing"
        />

        <p class="type-small text-muted">
          {{ t('account.profile.memberSince', { date: memberSince }) }}
        </p>
        <p v-if="saved" class="type-small text-success">{{ t('account.profile.saved') }}</p>

        <Stack direction="row" gap="sm">
          <Button v-if="!editing" @click="startEdit">{{ t('account.profile.edit') }}</Button>
          <template v-else>
            <Button @click="save">{{ t('account.profile.save') }}</Button>
            <Button color="ghost" @click="cancel">{{ t('common.cancel') }}</Button>
          </template>
        </Stack>
      </Stack>
    </Stack>
  </AccountSection>
</template>
