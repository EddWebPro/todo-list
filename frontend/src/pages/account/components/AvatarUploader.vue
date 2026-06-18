<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import Avatar from '@/ui/Avatar.vue'
import Stack from '@/ui/Stack.vue'
import FileButton from '@/ui/FileButton.vue'
import Button from '@/ui/Button.vue'
import Icon from '@/ui/Icon.vue'

defineProps<{
  name: string
  avatar: string | null
}>()

const emit = defineEmits<{
  (e: 'update', value: string | null): void
}>()

const { t } = useI18n()

const MAX_DIM = 256

const onSelect = (file: File) => {
  const reader = new FileReader()
  reader.onload = () => {
    const img = new Image()
    img.onload = () => {
      let { width, height } = img
      if (width > height && width > MAX_DIM) {
        height = Math.round((height * MAX_DIM) / width)
        width = MAX_DIM
      } else if (height > MAX_DIM) {
        width = Math.round((width * MAX_DIM) / height)
        height = MAX_DIM
      }
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      ctx.drawImage(img, 0, 0, width, height)
      emit('update', canvas.toDataURL('image/jpeg', 0.85))
    }
    img.src = reader.result as string
  }
  reader.readAsDataURL(file)
}
</script>

<template>
  <Stack direction="row" gap="md" align="center" wrap>
    <Avatar :name="name" :avatar="avatar" :size="88" />
    <Stack direction="row" gap="sm" wrap>
      <FileButton @select="onSelect">
        <Icon name="upload" :size="18" />
        <span>{{ t('account.profile.changeAvatar') }}</span>
      </FileButton>
      <Button v-if="avatar" color="outline" @click="emit('update', null)">
        <Icon name="trash" :size="18" />
        <span>{{ t('account.profile.removeAvatar') }}</span>
      </Button>
    </Stack>
  </Stack>
</template>
