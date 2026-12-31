import { isAxiosError } from 'axios'
import api from './axios'
import { ImageDecodeError, UnsupportedImageTypeError } from '@/utils/resizeImage'

export interface CreateListingData {
  title: string
  description: string
  country: string
  countryCode: string
  city: string
  state?: string
  address: string
  postalCode?: string
  complement?: string
  lat: number
  lng: number
  pricePerNight: number
  cleaningFee?: number
  currency: string
  minNights: number
  maxNights: number
  maxGuests: number
  bedrooms: number
  beds: number
  bathrooms: number
  photos: string[]
  amenities: string[]
  unavailableDates: string[]
  specialPrices: Array<{ date: string; price: number }>
  type: string
}

export interface CreateListingResponse {
  id: number
  status: string
}

export interface ListingSummary {
  id: number
  title: string
  city: string
  country: string
  pricePerNight: number
  currency: string
  status: string
  photoUrl: string | null
  createdAt: string
}

export interface PublicListingResponse {
  id: number
  title: string
  city: string
  country: string
  type: string
  maxGuests: number | null
  pricePerNight: number
  currency: string
  photoUrl: string | null
  /** Prix du séjour cherché, ménage compris ; null sans dates */
  totalPrice: number | null
}

export interface PublicListingsParams {
  city?: string
  from?: string
  to?: string
  guests?: number
  minPrice?: number
  maxPrice?: number
  page?: number
  size?: number
}

export interface SpecialPriceResponse {
  date: string
  price: number
}

export interface PublicListingDetailResponse {
  id: number
  title: string
  description: string
  city: string
  state: string | null
  country: string
  type: string
  maxGuests: number | null
  bedrooms: number | null
  beds: number | null
  bathrooms: number | null
  pricePerNight: number
  cleaningFee: number | null
  currency: string
  minNights: number | null
  maxNights: number | null
  photos: string[]
  amenities: string[]
  unavailableDates: string[]
  specialPrices: SpecialPriceResponse[]
}

export interface PageResponse<T> {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}

export interface UploadImageResponse {
  url: string
}

export interface ApiErrorResponse {
  status: number
  error: string
  message: string
  path: string
}

export function createListing(data: CreateListingData) {
  return api.post<CreateListingResponse>('/api/listings', data)
}

export async function getMyListings(): Promise<ListingSummary[]> {
  const response = await api.get<ListingSummary[]>('/api/listings/mine')
  return response.data
}

/** Annonces publiées, visibles sans connexion, les plus récentes d'abord. */
export async function getPublicListings(
  params: PublicListingsParams = {},
): Promise<PageResponse<PublicListingResponse>> {
  const response = await api.get<PageResponse<PublicListingResponse>>('/api/listings', { params })
  return response.data
}

/** Fiche d'une annonce publiée, visible sans connexion. */
export async function getPublicListing(id: string): Promise<PublicListingDetailResponse> {
  const response = await api.get<PublicListingDetailResponse>(`/api/listings/${id}`)
  return response.data
}

export async function uploadListingPhoto(
  file: File,
  onProgress?: (percent: number) => void,
): Promise<string> {
  const formData = new FormData()
  formData.append('file', file)

  const response = await api.post<UploadImageResponse>('/api/uploads/images', formData, {
    // Annule le 'application/json' de l'instance : le navigateur pose le multipart et sa boundary
    headers: { 'Content-Type': undefined },
    // Plus long que le délai global : envoi d'une photo sur une connexion lente
    timeout: 300_000,
    onUploadProgress: (event) => {
      if (event.total) onProgress?.(Math.round((event.loaded / event.total) * 100))
    },
  })

  return response.data.url
}

const NOT_AN_IMAGE_MESSAGE = "Ce fichier n'est pas une image acceptée (JPEG, PNG ou WebP)."

export function uploadErrorMessage(error: unknown): string {
  if (error instanceof ImageDecodeError) {
    return 'Format non pris en charge par ce navigateur (HEIC ?). Exportez la photo en JPEG.'
  }
  if (error instanceof UnsupportedImageTypeError) return NOT_AN_IMAGE_MESSAGE

  if (isAxiosError<Partial<ApiErrorResponse>>(error)) {
    if (!error.response) {
      return 'Envoi impossible. Vérifiez votre connexion et réessayez (le serveur peut mettre jusqu\'à deux minutes à démarrer).'
    }
    if (error.response.status === 400) return error.response.data?.message || NOT_AN_IMAGE_MESSAGE
    if (error.response.status === 413) return 'Photo trop lourde (10 Mo maximum).'
  }

  return "La photo n'a pas pu être envoyée. Réessayez."
}
