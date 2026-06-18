<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import Page from '@/ui/Page.vue'
import Stack from '@/ui/Stack.vue'
import Grid from '@/ui/Grid.vue'
import Card from '@/ui/Card.vue'
import Button from '@/ui/Button.vue'
import Icon from '@/ui/Icon.vue'
import IconBadge from '@/ui/IconBadge.vue'
import type { IconName } from '@/ui/icons/registry'

const { t } = useI18n()

const features: { icon: IconName; title: string; text: string }[] = [
  { icon: 'checklist', title: 'home.features.organize', text: 'home.features.organizeText' },
  { icon: 'chart-bar', title: 'home.features.progress', text: 'home.features.progressText' },
  { icon: 'user-circle', title: 'home.features.account', text: 'home.features.accountText' },
]
</script>

<template>
  <Page>
    <Stack gap="xl">
      <Stack gap="md" align="center">
        <span class="type-small type-strong text-accent">{{ t('home.title') }}</span>
        <h1 class="type-display text-center">{{ t('home.subtitle') }}</h1>
        <p class="type-body text-secondary text-center">{{ t('home.p1') }}</p>
        <p class="type-body text-muted text-center">{{ t('home.p2') }}</p>
        <Button :to="{ name: 'todos' }">
          <span>{{ t('home.getStarted') }}</span>
          <Icon name="arrow-right" :size="18" />
        </Button>
      </Stack>

      <Grid :min="220" gap="md">
        <Card v-for="f in features" :key="f.title">
          <Stack gap="sm">
            <IconBadge :icon="f.icon" />
            <h3 class="type-h3">{{ t(f.title) }}</h3>
            <p class="type-small text-secondary">{{ t(f.text) }}</p>
          </Stack>
        </Card>
      </Grid>
    </Stack>
  </Page>
</template>
