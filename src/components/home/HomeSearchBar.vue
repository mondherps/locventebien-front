<script setup lang="ts">
import { ref, watch } from 'vue'

const props = defineProps<{ city: string }>()
const emit = defineEmits<{ search: [city: string] }>()

const destination = ref(props.city)

// La ville peut changer sans passer par ce champ : retour arrière, « Voir toutes les annonces »
watch(
  () => props.city,
  (city) => {
    destination.value = city
  },
)
</script>

<template>
  <form
    role="search"
    class="box-border flex w-full max-w-[620px] items-center gap-2 rounded-full bg-white py-2 pl-7 pr-2 shadow-lg"
    @submit.prevent="emit('search', destination.trim())"
  >
    <label class="flex min-w-0 flex-1 flex-col text-left text-[13px] font-semibold text-gray-900">
      Destination
      <input
        v-model="destination"
        type="search"
        maxlength="100"
        placeholder="Tunis, Sousse, Chebba…"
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
      Rechercher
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
