import { locale, t } from '@/i18n'

/**
 * Noms arabes des lieux. Le serveur et l'adresse du site (/?city=Sousse) gardent toujours
 * le nom français ; un lieu absent de la liste s'affiche tel que l'hôte l'a écrit.
 */
const COUNTRIES: Record<string, string> = {
  Tunisie: 'تونس',
  Algérie: 'الجزائر',
  Libye: 'ليبيا',
  Maroc: 'المغرب',
  France: 'فرنسا',
  Italie: 'إيطاليا',
  Allemagne: 'ألمانيا',
  Espagne: 'إسبانيا',
  'États-Unis': 'الولايات المتحدة',
}

const CITIES: Record<string, string> = {
  // Chefs-lieux des 24 gouvernorats
  Tunis: 'تونس العاصمة',
  Ariana: 'أريانة',
  'Ben Arous': 'بن عروس',
  Manouba: 'منوبة',
  Nabeul: 'نابل',
  Zaghouan: 'زغوان',
  Bizerte: 'بنزرت',
  Béja: 'باجة',
  Jendouba: 'جندوبة',
  'Le Kef': 'الكاف',
  Siliana: 'سليانة',
  Sousse: 'سوسة',
  Monastir: 'المنستير',
  Mahdia: 'المهدية',
  Sfax: 'صفاقس',
  Kairouan: 'القيروان',
  Kasserine: 'القصرين',
  'Sidi Bouzid': 'سيدي بوزيد',
  Gabès: 'قابس',
  Médenine: 'مدنين',
  Tataouine: 'تطاوين',
  Gafsa: 'قفصة',
  Tozeur: 'توزر',
  Kébili: 'قبلي',

  // Autres villes et lieux de séjour
  'Ain Draham': 'عين دراهم',
  Akouda: 'أكودة',
  Carthage: 'قرطاج',
  Chebba: 'الشابة',
  Djerba: 'جربة',
  Douz: 'دوز',
  'El Haouaria': 'الهوارية',
  'El Jem': 'الجم',
  Enfidha: 'النفيضة',
  Gammarth: 'قمرت',
  'Ghar El Melh': 'غار الملح',
  'Hammam Sousse': 'حمام سوسة',
  Hammamet: 'الحمامات',
  Hergla: 'هرقلة',
  'Houmt Souk': 'حومة السوق',
  Kélibia: 'قليبية',
  Kerkennah: 'قرقنة',
  Korba: 'قربة',
  'Ksour Essef': 'قصور الساف',
  'La Goulette': 'حلق الوادي',
  'La Marsa': 'المرسى',
  'Le Bardo': 'باردو',
  Matmata: 'مطماطة',
  'Menzel Temime': 'منزل تميم',
  Midoun: 'ميدون',
  Nefta: 'نفطة',
  'Port El Kantaoui': 'مرسى القنطاوي',
  'Raf Raf': 'رفراف',
  Salakta: 'سلقطة',
  'Sidi Bou Said': 'سيدي بوسعيد',
  Soliman: 'سليمان',
  Tabarka: 'طبرقة',
  Zarzis: 'جرجيس',
}

const GOVERNORATE = /^gouvernorat (?:de la |de l['’]|du |de |d['’])/i

/** Ignore la casse, les accents, les espaces, les tirets et les variantes d'écriture arabes (أ/ا, ة/ه, ى/ي, ال). */
function normalize(name: string): string {
  return name
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[-\s]+/g, '')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/^ال/, '')
}

const byFrenchName = (names: Record<string, string>) =>
  new Map(Object.entries(names).map(([french, arabic]) => [normalize(french), arabic]))

const arabicCities = byFrenchName(CITIES)
arabicCities.set('kef', CITIES['Le Kef']!) // « Gouvernorat du Kef »
const arabicCountries = byFrenchName(COUNTRIES)
const citiesByArabicName = Object.entries(CITIES).map(([french, arabic]) => ({
  french,
  arabic: normalize(arabic),
}))

/** Nom de la ville dans la langue affichée. */
export function cityLabel(city: string): string {
  return (locale.value === 'ar' && arabicCities.get(normalize(city))) || city
}

function countryLabel(country: string): string {
  return (locale.value === 'ar' && arabicCountries.get(normalize(country))) || country
}

function stateLabel(state: string): string {
  if (locale.value !== 'ar') return state
  const name = state.replace(GOVERNORATE, '')
  // « ولاية تونس », et non « ولاية تونس العاصمة »
  const arabic = normalize(name) === 'tunis' ? 'تونس' : arabicCities.get(normalize(name))
  return arabic ? `ولاية ${arabic}` : state
}

/** « Chebba, Tunisie » ou « الشابة، تونس ». */
export function placeLabel(place: {
  city: string
  state?: string | null
  country: string
}): string {
  return [
    cityLabel(place.city),
    place.state && stateLabel(place.state),
    countryLabel(place.country),
  ]
    .filter(Boolean)
    .join(t('common.listSeparator'))
}

/** Ville saisie par le visiteur, en français pour le serveur : « سوسة » donne « Sousse ». */
export function toFrenchCity(input: string): string {
  const search = input.trim()
  if (!/\p{Script=Arabic}/u.test(search)) return search

  const name = normalize(search)
  const exact = citiesByArabicName.find(({ arabic }) => arabic === name)
  if (exact) return exact.french

  // Début de nom (« سوس », « تونس ») : seulement s'il n'y a pas de doute
  const matches = citiesByArabicName.filter(({ arabic }) => arabic.startsWith(name))
  return matches.length === 1 ? matches[0]!.french : search
}
