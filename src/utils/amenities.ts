import { t, te } from '@/i18n'

const ICONS: Record<string, string> = {
  wifi: 'mdi-wifi',
  tv: 'mdi-television',
  kitchen: 'mdi-silverware-fork-knife',
  washing_machine: 'mdi-washing-machine',
  free_parking: 'mdi-parking',
  paid_parking: 'mdi-parking',
  air_conditioning: 'mdi-snowflake',
  workspace: 'mdi-laptop',
  pool: 'mdi-pool',
  hot_tub: 'mdi-hot-tub',
  patio: 'mdi-flower-outline',
  bbq: 'mdi-grill-outline',
  outdoor_dining: 'mdi-table-chair',
  fire_pit: 'mdi-campfire',
  pool_table: 'mdi-billiards',
  fireplace: 'mdi-fireplace',
  piano: 'mdi-piano',
  gym: 'mdi-dumbbell',
  lake_access: 'mdi-waves',
  beach_access: 'mdi-beach',
  ski_in_out: 'mdi-ski',
  outdoor_shower: 'mdi-shower-head',
  smoke_alarm: 'mdi-smoke-detector-variant',
  first_aid: 'mdi-medical-bag',
  fire_extinguisher: 'mdi-fire-extinguisher',
  carbon_monoxide: 'mdi-molecule-co',
}

function normalize(amenity: string): string {
  return String(amenity || '')
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, '_')
}

/** Nom d'un équipement dans la langue affichée ; un identifiant inconnu est affiché lisiblement. */
export function getAmenityLabel(amenity: string): string {
  const id = normalize(amenity)
  if (te(`amenities.${id}`, 'fr')) return t(`amenities.${id}`)

  return id
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

export function getAmenityIcon(amenity: string): string {
  return ICONS[normalize(amenity)] ?? 'mdi-check'
}
