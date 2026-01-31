<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { createListing } from '@/service/listingService'

const router = useRouter()
const loading = ref(false)
const error = ref('')

const form = ref({
  title: '',
  description: '',
  city: '',
  address: '',
  pricePerNight: null as number | null,
  maxGuests: 1,
  type: 'APARTMENT',
})

async function submit() {
  error.value = ''
  loading.value = true

  try {
    await createListing(form.value)
    router.push('/dashboard') // ou /host/listings plus tard
  } catch (e) {
    error.value = 'Erreur lors de la création de l’annonce'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="min-h-screen bg-gray-50 py-16 px-6">
    <v-card elevation="0" class="max-w-3xl mx-auto rounded-2xl p-8 shadow-xl">
      <h1 class="text-2xl font-semibold mb-6">Créer une annonce</h1>

      <form @submit.prevent="submit" class="space-y-6">
        <!-- TITRE -->
        <v-text-field v-model="form.title" label="Titre de l’annonce" variant="outlined" required />

        <!-- DESCRIPTION -->
        <v-textarea
          v-model="form.description"
          label="Description"
          rows="4"
          variant="outlined"
          required
        />

        <!-- LOCALISATION -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <v-text-field v-model="form.city" label="Ville" variant="outlined" required />
          <v-text-field v-model="form.address" label="Adresse" variant="outlined" required />
        </div>

        <!-- DÉTAILS -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <v-text-field
            v-model="form.pricePerNight"
            label="Prix / nuit (€)"
            type="number"
            variant="outlined"
            required
          />

          <v-text-field
            v-model="form.maxGuests"
            label="Voyageurs"
            type="number"
            variant="outlined"
            required
          />

          <v-select
            v-model="form.type"
            label="Type de logement"
            :items="['APARTMENT', 'HOUSE', 'STUDIO']"
            variant="outlined"
            required
          />
        </div>

        <p v-if="error" class="text-red-500 text-sm">
          {{ error }}
        </p>

        <!-- CTA -->
        <div class="flex justify-end">
          <v-btn type="submit" color="primary" size="large" class="rounded-xl" :loading="loading">
            Publier l’annonce
          </v-btn>
        </div>
      </form>
    </v-card>
  </div>
</template>
