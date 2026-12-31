<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { getAmenityIcon, getAmenityLabel } from '@/utils/amenities'

const VISIBLE_COUNT = 6

const props = defineProps<{ amenities: string[] }>()

const { t } = useI18n()
const showAll = ref(false)
const visible = computed(() =>
  showAll.value ? props.amenities : props.amenities.slice(0, VISIBLE_COUNT),
)
</script>

<template>
  <ul class="m-0 grid list-none grid-cols-1 gap-4 p-0 sm:grid-cols-2">
    <li v-for="amenity in visible" :key="amenity" class="flex items-center gap-4">
      <v-icon :icon="getAmenityIcon(amenity)" color="primary" aria-hidden="true" />
      <span>{{ getAmenityLabel(amenity) }}</span>
    </li>
  </ul>
  <v-btn
    v-if="amenities.length > VISIBLE_COUNT"
    variant="outlined"
    rounded="pill"
    size="large"
    class="mt-6 normal-case tracking-normal"
    :aria-expanded="showAll"
    @click="showAll = !showAll"
  >
    {{
      showAll
        ? t('listing.showFewerAmenities')
        : t('listing.showAllAmenities', { n: amenities.length }, amenities.length)
    }}
  </v-btn>
</template>
