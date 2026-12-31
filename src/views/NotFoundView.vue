<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import MessagePage from '@/components/layout/MessagePage.vue'

const { t } = useI18n()
</script>

<template>
  <MessagePage :title="t('notFound.title')" :message="t('notFound.message')" />
</template>
