<script setup lang="ts">
import { computed } from 'vue'
import { locale, setLocale, type Locale } from '@/i18n'

// Le bouton porte le nom de l'autre langue, écrit dans cette langue
const other = computed<{ code: Locale; name: string }>(() =>
  locale.value === 'ar' ? { code: 'fr', name: 'Français' } : { code: 'ar', name: 'العربية' },
)
</script>

<template>
  <v-btn
    variant="text"
    rounded="pill"
    class="!min-w-0 !px-[10px] normal-case tracking-normal"
    :lang="other.code"
    @click="setLocale(other.code)"
  >
    {{ other.name }}
  </v-btn>
</template>
