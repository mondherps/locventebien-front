import { ref } from 'vue'
import { uploadErrorMessage, uploadListingPhoto } from '@/service/listingService'
import { resizeImageForUpload } from '@/utils/resizeImage'

export interface UploadProgress {
  step: 'preparing' | 'uploading'
  current: number
  total: number
  percent: number
}

export interface UploadFailure {
  fileName: string
  message: string
}

export function usePhotoUpload() {
  const progress = ref<UploadProgress | null>(null)
  const failures = ref<UploadFailure[]>([])

  /** Prépare puis envoie les photos une par une ; un échec ne bloque pas les suivantes. */
  async function uploadPhotos(files: File[], onUploaded: (url: string) => void) {
    failures.value = []
    const total = files.length

    for (const [index, file] of files.entries()) {
      const current = index + 1
      try {
        progress.value = { step: 'preparing', current, total, percent: 0 }
        const resized = await resizeImageForUpload(file)

        progress.value = { step: 'uploading', current, total, percent: 0 }
        const url = await uploadListingPhoto(resized, (percent) => {
          progress.value = { step: 'uploading', current, total, percent }
        })
        onUploaded(url)
      } catch (error) {
        console.error('Erreur upload photo:', error)
        failures.value.push({ fileName: file.name, message: uploadErrorMessage(error) })
      }
    }

    progress.value = null
  }

  return { progress, failures, uploadPhotos }
}
