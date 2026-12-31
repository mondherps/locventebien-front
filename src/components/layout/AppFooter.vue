<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { API_URL } from '@/config'

const { t } = useI18n()
</script>

<template>
  <footer class="border-t border-gray-200 bg-white py-6">
    <div class="text-center text-sm text-gray-500">{{ t('footer.rights') }}</div>
    <div class="mt-[4px] text-center text-sm">
      <a
        :href="`${API_URL}/demo/credits.html`"
        target="_blank"
        rel="noopener"
        class="text-gray-500 underline"
      >
        {{ t('footer.photoCredits') }}
      </a>
    </div>
  </footer>
</template>
