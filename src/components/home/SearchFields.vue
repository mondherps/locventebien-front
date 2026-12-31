<script setup lang="ts">
import { computed, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { MAX_DAYS_AHEAD, MAX_GUESTS, MAX_NIGHTS, type TripCriteria } from '@/utils/search'
import { addDays, today } from '@/utils/stay'

/** `row` : champs côte à côte dans la barre ; sinon, champs encadrés l'un sous l'autre. */
defineProps<{ row?: boolean }>()
const { t } = useI18n()
const draft = defineModel<TripCriteria>({ required: true })

const minArrival = today()
const maxArrival = addDays(minArrival, MAX_DAYS_AHEAD)
const maxDeparture = computed(
  () => addDays(draft.value.from || maxArrival, MAX_NIGHTS) || maxArrival,
)
const minDeparture = computed(() => addDays(draft.value.from || minArrival, 1) || minArrival)

// Le départ suit l'arrivée quand elle passe après lui
watch(
  () => draft.value.from,
  (from) => {
    if (from && draft.value.to && draft.value.to <= from) draft.value.to = addDays(from, 1)
  },
)
</script>

<template>
  <div class="fields" :class="{ row }">
    <label class="field destination">
      {{ t('search.destination') }}
      <input
        v-model="draft.city"
        type="search"
        maxlength="100"
        autocomplete="off"
        :placeholder="t('search.allCities')"
      />
    </label>
    <label class="field">
      {{ t('stay.arrival') }}
      <input
        v-model="draft.from"
        type="date"
        :min="minArrival"
        :max="maxArrival"
        :required="!!draft.to"
      />
    </label>
    <label class="field">
      {{ t('stay.departure') }}
      <input
        v-model="draft.to"
        type="date"
        :min="minDeparture"
        :max="maxDeparture"
        :required="!!draft.from"
      />
    </label>
    <label class="field guests">
      {{ t('search.guests') }}
      <select v-model.number="draft.guests">
        <option v-for="n in MAX_GUESTS" :key="n" :value="n">
          {{ n === MAX_GUESTS ? t('search.orMore', { n }) : n }}
        </option>
      </select>
    </label>
  </div>
</template>

<style scoped>
.fields {
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-width: 0;
}
.field {
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  border: 1px solid #767676;
  border-radius: 14px;
  padding: 12px 16px;
  color: #111827;
  font-size: 13px;
  font-weight: 600;
  text-align: start;
}
.field:focus-within {
  border-color: rgb(var(--v-theme-primary));
  box-shadow: 0 0 0 1px rgb(var(--v-theme-primary));
}
.field input,
.field select {
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  min-height: 28px;
  border: 0;
  padding: 0;
  outline: none;
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: 16px; /* en dessous, l'iPhone zoome sur le champ */
  font-weight: 400;
}
.field select {
  appearance: auto; /* Vuetify retire la flèche */
}
.field input::placeholder {
  color: #6b7280;
  opacity: 1;
}

.row {
  flex: 1 1 0;
  flex-direction: row;
  align-items: center;
  gap: 0;
}
.row .field {
  flex: 1 1 0;
  border: 0;
  border-inline-start: 1px solid #dddddd;
  border-radius: 0;
  padding: 2px 16px;
}
.row .field:focus-within {
  border-radius: 8px;
  box-shadow: 0 0 0 2px rgb(var(--v-theme-primary));
}
.row .destination {
  flex-grow: 1.5;
  border-inline-start: 0;
}
.row .guests {
  flex-grow: 0.8;
}
</style>
