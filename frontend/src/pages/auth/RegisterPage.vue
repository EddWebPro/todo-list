<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import AuthLayout from '@/ui/AuthLayout.vue'
import Stack from '@/ui/Stack.vue'
import FormField from '@/ui/FormField.vue'
import Button from '@/ui/Button.vue'
import { useAuth } from '@/shared/composables/useAuth'

const { t } = useI18n()
const router = useRouter()
const { register, loading } = useAuth()

const name = ref('')
const email = ref('')
const password = ref('')
const error = ref('')

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const submit = async () => {
  error.value = ''
  if (!name.value.trim() || !email.value.trim() || !password.value) {
    error.value = t('auth.errors.required')
    return
  }
  if (name.value.trim().length < 2) {
    error.value = t('auth.errors.nameShort')
    return
  }
  if (!emailRe.test(email.value.trim())) {
    error.value = t('auth.errors.emailInvalid')
    return
  }
  if (password.value.length < 6) {
    error.value = t('auth.errors.passwordShort')
    return
  }
  try {
    await register({ name: name.value, email: email.value, password: password.value })
    router.push({ name: 'home' })
  } catch (e) {
    const code = e instanceof Error ? e.message : ''
    error.value = code === 'emailTaken' ? t('auth.errors.emailTaken') : String(code)
  }
}
</script>

<template>
  <AuthLayout :title="t('auth.registerTitle')" :subtitle="t('auth.registerSubtitle')">
    <form @submit.prevent="submit">
      <Stack gap="md">
        <FormField
          v-model="name"
          :label="t('auth.name')"
          :placeholder="t('auth.namePlaceholder')"
          autocomplete="name"
        />
        <FormField
          v-model="email"
          type="email"
          :label="t('auth.email')"
          :placeholder="t('auth.emailPlaceholder')"
          autocomplete="email"
        />
        <FormField
          v-model="password"
          type="password"
          :label="t('auth.password')"
          :placeholder="t('auth.passwordPlaceholder')"
          autocomplete="new-password"
        />
        <p v-if="error" class="type-small text-danger">{{ error }}</p>
        <Button type="submit" block :disabled="loading">{{ t('auth.signUp') }}</Button>
      </Stack>
    </form>

    <template #footer>
      {{ t('auth.haveAccount') }}
      <RouterLink :to="{ name: 'login' }" class="link">{{ t('auth.toLogin') }}</RouterLink>
    </template>
  </AuthLayout>
</template>
