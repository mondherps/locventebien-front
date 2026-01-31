import api from './axios'

export function createListing(data: {
  title: string
  description: string
  city: string
  address: string
  pricePerNight: number
  maxGuests: number
  type: string
}) {
  return api.post('/api/listings', data)
}
