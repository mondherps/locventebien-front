<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { uploadListingPhoto } from '../../service/listingService'

const props = defineProps<{
  modelValue: {
    photos: string[]
  }
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: typeof props.modelValue): void
  (e: 'valid', value: boolean): void
}>()

const fileInput = ref<HTMLInputElement>()
const isLoading = ref(false)
const uploadError = ref('')
const brokenImages = ref<Record<number, boolean>>({})

function triggerFileInput() {
  fileInput.value?.click()
}

async function onFileSelected(event: Event) {
  const files = (event.target as HTMLInputElement).files
  if (!files) return

  isLoading.value = true
  uploadError.value = ''

  try {
    const remainingSlots = Math.max(0, 5 - props.modelValue.photos.length)
    const maxToUpload = Math.min(files.length, remainingSlots)

    const uploadedUrls: string[] = []

    for (let i = 0; i < maxToUpload; i++) {
      const file = files[i]
      if (!file) continue

      try {
        const url = await uploadListingPhoto(file)
        uploadedUrls.push(url)
      } catch (error) {
        console.error('Erreur upload photo:', error)
        uploadError.value = "Une ou plusieurs photos n'ont pas pu être uploadées. Vérifiez que le backend est démarré."
      }
    }

    if (uploadedUrls.length > 0) {
      const updated = {
        ...props.modelValue,
        photos: [...props.modelValue.photos, ...uploadedUrls],
      }
      emit('update:modelValue', updated)
    }
  } finally {
    isLoading.value = false
  }

  // Reset input
  if (fileInput.value) fileInput.value.value = ''
}

function onImageError(index: number) {
  brokenImages.value = { ...brokenImages.value, [index]: true }
}

function removePhoto(index: number) {
  const updated = {
    ...props.modelValue,
    photos: props.modelValue.photos.filter((_, i) => i !== index),
  }
  emit('update:modelValue', updated)
}

// Vérifier que au moins 1 photo est présente
const isValid = computed(() => props.modelValue.photos.length > 0)

watch(isValid, (val) => emit('valid', val), { immediate: true })
</script>

<template>
  <div class="max-w-xl mx-auto space-y-6">
    <div>
      <h1 class="text-2xl font-semibold leading-tight mb-2">Ajoute des photos</h1>
      <p class="text-sm text-gray-600">
        Les annonces avec des photos de qualité attirent plus de voyageurs. (Maximum 5 photos)
      </p>
    </div>

    <!-- GRILLE DE PHOTOS -->
    <div class="grid grid-cols-2 gap-4">
      <!-- Photos existantes -->
      <div
        v-for="(photo, idx) in props.modelValue.photos"
        :key="idx"
        class="relative aspect-square rounded-lg overflow-hidden bg-gray-100 group"
      >
        <img
          v-if="!brokenImages[idx]"
          :src="photo"
          :alt="`Photo ${idx + 1}`"
          class="w-full h-full object-cover"
          @error="onImageError(idx)"
        />
        <div v-else class="w-full h-full flex items-center justify-center text-center px-3 text-xs text-red-600">
          Image non accessible.
        </div>
        <!-- Bouton supprimer au hover -->
        <button
          @click="removePhoto(idx)"
          class="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <!-- Bouton ajouter (si < 5 photos) -->
      <button
        v-if="props.modelValue.photos.length < 5"
        @click="triggerFileInput"
        :disabled="isLoading"
        class="aspect-square rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center text-gray-400 hover:border-black hover:text-black transition disabled:opacity-50"
      >
        <div class="text-center">
          <svg v-if="!isLoading" class="w-8 h-8 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
          </svg>
          <span v-if="!isLoading" class="text-sm font-medium">Ajouter</span>
          <span v-else class="text-sm">Chargement...</span>
        </div>
      </button>
    </div>

    <!-- INPUT CACHÉ -->
    <input
      ref="fileInput"
      type="file"
      multiple
      accept="image/*"
      @change="onFileSelected"
      class="hidden"
    />

    <!-- MESSAGE INFO -->
    <div v-if="uploadError" class="bg-red-50 border border-red-200 rounded-lg p-4">
      <p class="text-sm text-red-700">{{ uploadError }}</p>
    </div>

    <div v-if="props.modelValue.photos.length === 0" class="bg-blue-50 border border-blue-200 rounded-lg p-4">
      <p class="text-sm text-blue-700">
        ⚠️ Vous devez ajouter au moins une photo pour continuer.
      </p>
    </div>

    <div v-else class="text-sm text-gray-600">
      {{ props.modelValue.photos.length }}/5 photos ajoutées
    </div>
  </div>
</template>

<style scoped>
.max-w-xl {
  max-width: 600px;
}
</style>
