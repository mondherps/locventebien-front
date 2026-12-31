<script setup lang="ts">
import { API_URL } from '@/config'
</script>

<template>
  <footer class="border-t border-gray-200 bg-white py-6">
    <div class="text-center text-sm text-gray-500">© 2026 LocVenteBien — Tous droits réservés</div>
    <div class="mt-[4px] text-center text-sm">
      <a :href="`${API_URL}/demo/credits.html`" target="_blank" rel="noopener" class="text-gray-500 underline">
        Crédits photos
      </a>
    </div>
  </footer>
</template>
