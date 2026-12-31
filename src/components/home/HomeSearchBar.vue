<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import SearchFields from '@/components/home/SearchFields.vue'
import { cityLabel } from '@/utils/places'
import { datesLabel, guestsLabel, type SearchCriteria, type TripCriteria } from '@/utils/search'

const props = defineProps<{ criteria: SearchCriteria; active: boolean }>()
const emit = defineEmits<{ search: [trip: TripCriteria] }>()

const { t } = useI18n()
const toDraft = ({ city, from, to, guests }: TripCriteria): TripCriteria => ({
  city: cityLabel(city),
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
// Au changement de langue, la ville est traduite, sauf une saisie pas encore envoyée
watch(
  () => cityLabel(props.criteria.city),
  (label, oldLabel) => {
    if (draft.value.city === oldLabel) draft.value.city = label
  },
)
// Fenêtre fermée sans chercher : on repart des critères affichés
watch(dialog, (open) => {
  if (open) draft.value = toDraft(props.criteria)
})

const summaryTitle = computed(() =>
  props.active ? cityLabel(props.criteria.city) || t('search.allCities') : t('search.whereTo'),
)
const summaryText = computed(() => {
  if (!props.active) return t('search.summaryHint')
  const { from, to, guests } = props.criteria
  return [datesLabel(from, to), guestsLabel(guests)].join(t('common.listSeparator'))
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
      {{ t('home.search') }}
    </v-btn>
  </form>

  <v-dialog v-model="dialog" fullscreen scrollable :aria-label="t('search.title')">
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
          <h2 class="m-0 text-2xl font-bold tracking-tight">{{ t('search.title') }}</h2>
          <v-btn
            variant="text"
            color="primary"
            class="normal-case tracking-normal"
            @click="dialog = false"
          >
            {{ t('search.close') }}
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
          {{ t('home.search') }}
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
