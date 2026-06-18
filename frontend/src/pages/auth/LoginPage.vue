<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import AuthLayout from '@/ui/AuthLayout.vue'
import Stack from '@/ui/Stack.vue'
import FormField from '@/ui/FormField.vue'
import Button from '@/ui/Button.vue'
import { useAuth } from '@/shared/composables/useAuth'
import { useToasts } from '@/shared/composables/useToasts'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const { login, loading } = useAuth()
const { push } = useToasts()

const email = ref('')
const password = ref('')
const error = ref('')

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const submit = async () => {
  error.value = ''
  if (!email.value.trim() || !password.value) {
    error.value = t('auth.errors.required')
    return
  }
  if (!emailRe.test(email.value.trim())) {
    error.value = t('auth.errors.emailInvalid')
    return
  }
  try {
    const user = await login({ email: email.value, password: password.value })
    push({
      title: t('auth.signedIn'),
      body: t('auth.signedInBody', { name: user.name }),
      tone: 'success',
    })
    const redirect = Array.isArray(route.query.redirect)
      ? route.query.redirect[0]
      : route.query.redirect
    router.push(redirect || { name: 'home' })
  } catch (e) {
    const code = e instanceof Error ? e.message : ''
    error.value = code === 'invalidCredentials' ? t('auth.errors.invalidCredentials') : String(code)
  }
}
</script>

<template>
  <AuthLayout :title="t('auth.loginTitle')" :subtitle="t('auth.loginSubtitle')">
    <form @submit.prevent="submit">
      <Stack gap="md">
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
          autocomplete="current-password"
        />
        <p v-if="error" class="type-small text-danger">{{ error }}</p>
        <Button type="submit" block :disabled="loading">{{ t('auth.signIn') }}</Button>
      </Stack>
    </form>

    <template #footer>
      {{ t('auth.noAccount') }}
      <RouterLink :to="{ name: 'register' }" class="link">{{ t('auth.toRegister') }}</RouterLink>
    </template>
  </AuthLayout>
</template>
