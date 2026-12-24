import api from './axios'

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

export function createListing(data: CreateListingData) {
  return api.post<CreateListingResponse>('/api/listings', data)
}

export async function getMyListings(): Promise<ListingSummary[]> {
  const response = await api.get<ListingSummary[]>('/api/listings/mine')
  return response.data
}

export async function uploadListingPhoto(file: File): Promise<string> {
  const formData = new FormData()
  formData.append('file', file)

  const response = await api.post<{ url: string }>('/api/uploads/images', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })

  return response.data.url
}
