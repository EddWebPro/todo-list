<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import AccountSection from '../components/AccountSection.vue'
import Card from '@/ui/Card.vue'
import Stack from '@/ui/Stack.vue'
import FormField from '@/ui/FormField.vue'
import Button from '@/ui/Button.vue'
import IconBadge from '@/ui/IconBadge.vue'
import { useAuth } from '@/shared/composables/useAuth'

const { t } = useI18n()
const { changePassword, deleteAccount } = useAuth()

const current = ref('')
const next = ref('')
const confirm = ref('')
const pwError = ref('')
const pwSuccess = ref(false)

const submitPassword = async () => {
  pwError.value = ''
  pwSuccess.value = false
  if (!current.value || !next.value || !confirm.value) {
    pwError.value = t('auth.errors.required')
    return
  }
  if (next.value.length < 6) {
    pwError.value = t('auth.errors.passwordShort')
    return
  }
  if (next.value !== confirm.value) {
    pwError.value = t('account.security.passwordMismatch')
    return
  }
  try {
    await changePassword(current.value, next.value)
    pwSuccess.value = true
    current.value = ''
    next.value = ''
    confirm.value = ''
  } catch (e) {
    const code = e instanceof Error ? e.message : ''
    pwError.value = code === 'wrongCurrent' ? t('account.security.wrongCurrent') : String(code)
  }
}

const deleteConfirm = ref('')
const canDelete = computed(() => deleteConfirm.value.trim() === t('account.security.confirmWord'))

const confirmDelete = async () => {
  if (!canDelete.value) return
  await deleteAccount()
}
</script>

<template>
  <Stack gap="lg">
    <AccountSection
      :title="t('account.security.changePassword')"
      :subtitle="t('account.security.subtitle')"
    >
      <form @submit.prevent="submitPassword">
        <Stack gap="md">
          <FormField
            v-model="current"
            type="password"
            :label="t('account.security.currentPassword')"
            autocomplete="current-password"
          />
          <FormField
            v-model="next"
            type="password"
            :label="t('account.security.newPassword')"
            autocomplete="new-password"
          />
          <FormField
            v-model="confirm"
            type="password"
            :label="t('account.security.confirmPassword')"
            autocomplete="new-password"
          />
          <p v-if="pwError" class="type-small text-danger">{{ pwError }}</p>
          <p v-if="pwSuccess" class="type-small text-success">
            {{ t('account.security.passwordChanged') }}
          </p>
          <div>
            <Button type="submit">{{ t('account.security.updatePassword') }}</Button>
          </div>
        </Stack>
      </form>
    </AccountSection>

    <Card tone="danger">
      <Stack gap="md">
        <Stack direction="row" gap="sm" align="center">
          <IconBadge icon="alert-triangle" tone="danger" />
          <h2 class="type-h2 text-danger">{{ t('account.security.dangerZone') }}</h2>
        </Stack>
        <p class="type-small text-secondary">{{ t('account.security.deleteWarning') }}</p>
        <FormField
          v-model="deleteConfirm"
          :label="t('account.security.deleteConfirm')"
          :placeholder="t('account.security.confirmWord')"
        />
        <div>
          <Button color="danger" :disabled="!canDelete" @click="confirmDelete">
            {{ t('account.security.deleteAccount') }}
          </Button>
        </div>
      </Stack>
    </Card>
  </Stack>
</template>
