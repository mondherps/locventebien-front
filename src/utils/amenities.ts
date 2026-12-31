const LABELS: Record<string, string> = {
  // Équipements préférés des voyageurs
  wifi: 'Wi-Fi',
  tv: 'Télévision',
  kitchen: 'Cuisine',
  washing_machine: 'Lave-linge',
  free_parking: 'Parking gratuit sur place',
  paid_parking: 'Parking payant sur place',
  air_conditioning: 'Climatisation',
  workspace: 'Espace de travail dédié',

  // Équipements hors du commun
  pool: 'Piscine',
  hot_tub: 'Jacuzzi',
  patio: 'Patio',
  bbq: 'Barbecue',
  outdoor_dining: 'Espace repas en plein air',
  fire_pit: 'Brasero',
  pool_table: 'Billard',
  fireplace: 'Cheminée',
  piano: 'Piano',
  gym: 'Appareils de fitness',
  lake_access: 'Accès au lac',
  beach_access: 'Accès à la plage',
  ski_in_out: 'Accessible à skis',
  outdoor_shower: 'Douche extérieure',

  // Équipements de sécurité
  smoke_alarm: 'Détecteur de fumée',
  first_aid: 'Kit de premiers secours',
  fire_extinguisher: 'Extincteur',
  carbon_monoxide: 'Détecteur de monoxyde de carbone',

  // Compatibilité anciens IDs
  washer: 'Lave-linge',
  dryer: 'Sèche-linge',
  heating: 'Chauffage',
  parking: 'Parking gratuit',
  carbon_monoxide_alarm: 'Détecteur de monoxyde de carbone',
  first_aid_kit: 'Kit de premiers secours',
  iron: 'Fer à repasser',
  hair_dryer: 'Sèche-cheveux',
  essentials: 'Produits de base',
  shampoo: 'Shampoing',
  hangers: 'Cintres',
  bed_linens: 'Draps',
  extra_pillows: 'Oreillers supplémentaires',
  ethernet: 'Connexion Ethernet',
  laptop_workspace: 'Espace de travail pour ordinateur',
  private_entrance: 'Entrée privée',
  lock_on_bedroom: 'Verrou sur la chambre',
  pets_allowed: 'Animaux acceptés',
  smoking_allowed: 'Fumeurs acceptés',
  events_allowed: 'Événements autorisés',
  long_term_stays: 'Séjours longue durée',
}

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

/** Nom français d'un équipement ; un identifiant inconnu est affiché lisiblement. */
export function getAmenityLabel(amenity: string): string {
  const id = normalize(amenity)
  if (LABELS[id]) return LABELS[id]

  return id
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

export function getAmenityIcon(amenity: string): string {
  return ICONS[normalize(amenity)] ?? 'mdi-check'
}
