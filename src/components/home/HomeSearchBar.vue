<script setup lang="ts">
import { ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { cityLabel, toFrenchCity } from '@/utils/places'

const props = defineProps<{ city: string }>()
const emit = defineEmits<{ search: [city: string] }>()

const { t } = useI18n()
const destination = ref(cityLabel(props.city))

// La ville peut changer sans passer par ce champ : retour arrière, « Voir toutes les annonces ».
// Au changement de langue, une saisie pas encore envoyée est gardée.
watch([() => props.city, () => cityLabel(props.city)], ([city, label], [oldCity, oldLabel]) => {
  if (city !== oldCity || destination.value === oldLabel) destination.value = label
})
</script>

<template>
  <form
    role="search"
    class="box-border flex w-full max-w-[620px] items-center gap-2 rounded-full bg-white py-2 pe-2 ps-7 shadow-lg"
    @submit.prevent="emit('search', toFrenchCity(destination))"
  >
    <label class="flex min-w-0 flex-1 flex-col text-start text-[13px] font-semibold text-gray-900">
      {{ t('home.destination') }}
      <input
        v-model="destination"
        type="search"
        maxlength="100"
        :placeholder="t('home.destinationPlaceholder')"
        class="destination w-full border-0 bg-transparent p-0 text-base font-normal text-gray-900"
      />
    </label>
    <v-btn
      type="submit"
      color="primary"
      variant="flat"
      rounded="pill"
      height="48"
      class="normal-case tracking-normal"
    >
      {{ t('home.search') }}
    </v-btn>
  </form>
</template>

<style scoped>
.destination {
  font-family: inherit;
  outline: none;
}
.destination::placeholder {
  color: #6b7280;
  opacity: 1;
}
form:focus-within {
  outline: 3px solid rgb(var(--v-theme-primary));
  outline-offset: 2px;
}
</style>
