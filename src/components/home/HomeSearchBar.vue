<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import SearchFields from '@/components/home/SearchFields.vue'
import { datesLabel, guestsLabel, type SearchCriteria, type TripCriteria } from '@/utils/search'

const props = defineProps<{ criteria: SearchCriteria; active: boolean }>()
const emit = defineEmits<{ search: [trip: TripCriteria] }>()

const toDraft = ({ city, from, to, guests }: TripCriteria): TripCriteria => ({
  city,
  from,
  to,
  guests,
})

const draft = ref(toDraft(props.criteria))
const dialog = ref(false)

// La recherche peut changer sans passer par ces champs : retour arrière, « Voir toutes les annonces »
// Champ par champ : changer le budget ne doit pas effacer une saisie en cours
watch(
  [
    () => props.criteria.city,
    () => props.criteria.from,
    () => props.criteria.to,
    () => props.criteria.guests,
  ],
  () => {
    draft.value = toDraft(props.criteria)
  },
)
// Fenêtre fermée sans chercher : on repart des critères affichés
watch(dialog, (open) => {
  if (open) draft.value = toDraft(props.criteria)
})

const summaryTitle = computed(() =>
  props.active ? props.criteria.city || 'Toutes les villes' : 'Où allez-vous ?',
)
const summaryText = computed(() => {
  if (!props.active) return 'Destination, dates, voyageurs'
  const { from, to, guests } = props.criteria
  return [datesLabel(from, to), guestsLabel(guests)].join(', ')
})

function submit() {
  dialog.value = false
  emit('search', { ...draft.value, city: draft.value.city.trim() })
}
</script>

<template>
  <form
    role="search"
    class="bar box-border hidden w-full max-w-[960px] items-center gap-2 rounded-full bg-white py-2 pe-2 ps-3 lg:flex"
    @submit.prevent="submit"
  >
    <SearchFields v-model="draft" row />
    <v-btn
      type="submit"
      color="primary"
      variant="flat"
      rounded="pill"
      height="48"
      class="flex-none normal-case tracking-normal"
    >
      Rechercher
    </v-btn>
  </form>

  <v-dialog v-model="dialog" fullscreen scrollable aria-label="Votre recherche">
    <!-- Bouton déclaré ici : il retrouve le focus à la fermeture -->
    <template #activator="{ props: activator }">
      <button
        type="button"
        class="bar summary box-border block w-full max-w-[620px] cursor-pointer rounded-full bg-white py-2 text-start text-gray-900 lg:hidden"
        v-bind="activator"
      >
        <span class="block truncate text-base font-semibold">{{ summaryTitle }}</span>
        <span class="block truncate text-sm text-gray-600">{{ summaryText }}</span>
      </button>
    </template>
    <div class="h-full overflow-y-auto bg-white">
      <form
        role="search"
        class="mx-auto box-border flex max-w-[620px] flex-col gap-6 px-[16px] py-5 text-gray-900"
        @submit.prevent="submit"
      >
        <div class="flex items-center justify-between gap-4">
          <h2 class="m-0 text-2xl font-bold tracking-tight">Votre recherche</h2>
          <v-btn
            variant="text"
            color="primary"
            class="normal-case tracking-normal"
            @click="dialog = false"
          >
            Fermer
          </v-btn>
        </div>
        <SearchFields v-model="draft" />
        <v-btn
          type="submit"
          color="primary"
          variant="flat"
          rounded="pill"
          height="52"
          class="normal-case tracking-normal"
        >
          Rechercher
        </v-btn>
      </form>
    </div>
  </v-dialog>
</template>

<style scoped>
.bar {
  border: 1px solid #dddddd;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
}
.summary {
  min-height: 64px;
  padding-inline: 26px;
  font-family: inherit;
}
.summary:focus-visible {
  outline: 3px solid rgb(var(--v-theme-primary));
  outline-offset: 2px;
}
</style>
