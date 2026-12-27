<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { usePhotoUpload } from '@/composables/usePhotoUpload'

const props = defineProps<{
  modelValue: {
    photos: string[]
  }
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: typeof props.modelValue): void
  (e: 'valid', value: boolean): void
}>()

const MAX_PHOTOS = 5

const fileInput = ref<HTMLInputElement>()
const limitMessage = ref('')
const brokenImages = ref<Record<string, boolean>>({})

const { progress, failures, uploadPhotos } = usePhotoUpload()
const isUploading = computed(() => progress.value !== null)

const progressLabel = computed(() => {
  if (!progress.value) return ''
  const { step, current, total, percent } = progress.value
  return step === 'preparing'
    ? `Préparation ${current}/${total}…`
    : `Envoi ${current}/${total} — ${percent} %`
})

function triggerFileInput() {
  fileInput.value?.click()
}

// Ajout photo par photo ; « Suivant » reste bloqué tant qu'un envoi est en cours (voir isValid)
function addPhoto(url: string) {
  emit('update:modelValue', {
    ...props.modelValue,
    photos: [...props.modelValue.photos, url],
  })
}

async function onFileSelected(event: Event) {
  const input = event.target as HTMLInputElement
  const files = Array.from(input.files ?? [])
  // Permet de resélectionner le même fichier
  input.value = ''
  if (files.length === 0) return

  const remainingSlots = Math.max(0, MAX_PHOTOS - props.modelValue.photos.length)
  limitMessage.value =
    files.length > remainingSlots
      ? `${MAX_PHOTOS} photos maximum : les fichiers en trop (${files.length - remainingSlots}) n'ont pas été ajoutés.`
      : ''

  await uploadPhotos(files.slice(0, remainingSlots), addPhoto)
}

function onImageError(url: string) {
  brokenImages.value = { ...brokenImages.value, [url]: true }
}

function removePhoto(index: number) {
  const updated = {
    ...props.modelValue,
    photos: props.modelValue.photos.filter((_, i) => i !== index),
  }
  emit('update:modelValue', updated)
}

// Vérifier que au moins 1 photo est présente
// Bloqué pendant un envoi : quitter l'étape démonte ce composant et ferait perdre les photos encore en cours
const isValid = computed(() => props.modelValue.photos.length > 0 && !isUploading.value)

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
        :key="photo"
        class="relative aspect-square rounded-lg overflow-hidden bg-gray-100 group"
      >
        <img
          v-if="!brokenImages[photo]"
          :src="photo"
          :alt="`Photo ${idx + 1}`"
          class="w-full h-full object-cover"
          @error="onImageError(photo)"
        />
        <div v-else class="w-full h-full flex items-center justify-center text-center px-3 text-xs text-red-600">
          Image non accessible.
        </div>
        <!-- Bouton supprimer : toujours visible sur mobile, au survol à partir de md -->
        <button
          type="button"
          :aria-label="`Supprimer la photo ${idx + 1}`"
          @click="removePhoto(idx)"
          class="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full md:opacity-0 md:group-hover:opacity-100 transition"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <!-- Bouton ajouter (si < 5 photos) -->
      <button
        v-if="props.modelValue.photos.length < MAX_PHOTOS"
        @click="triggerFileInput"
        :disabled="isUploading"
        class="aspect-square rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center text-gray-400 hover:border-black hover:text-black transition disabled:opacity-50"
      >
        <div class="text-center">
          <svg v-if="!isUploading" class="w-8 h-8 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
          </svg>
          <span v-if="!isUploading" class="text-sm font-medium">Ajouter</span>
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

    <!-- PROGRESSION -->
    <div v-if="progress" class="space-y-2" role="status">
      <v-progress-linear
        :model-value="progress.percent"
        :indeterminate="progress.step === 'preparing'"
        :aria-label="progressLabel"
        rounded
      />
      <p class="text-sm text-gray-600">{{ progressLabel }}</p>
    </div>

    <!-- MESSAGE INFO -->
    <div v-if="limitMessage" class="bg-amber-50 border border-amber-200 rounded-lg p-4">
      <p class="text-sm text-amber-800">{{ limitMessage }}</p>
    </div>

    <div v-if="failures.length > 0" class="bg-red-50 border border-red-200 rounded-lg p-4 space-y-2" role="alert">
      <p v-for="(failure, idx) in failures" :key="idx" class="text-sm text-red-700 break-words">
        <span class="font-medium">{{ failure.fileName }}</span> : {{ failure.message }}
      </p>
    </div>

    <div v-if="props.modelValue.photos.length === 0" class="bg-blue-50 border border-blue-200 rounded-lg p-4">
      <p class="text-sm text-blue-700">
        ⚠️ Vous devez ajouter au moins une photo pour continuer.
      </p>
    </div>

    <div v-else class="text-sm text-gray-600">
      {{ props.modelValue.photos.length }}/{{ MAX_PHOTOS }} photos ajoutées
    </div>
  </div>
</template>

<style scoped>
.max-w-xl {
  max-width: 600px;
}
</style>
