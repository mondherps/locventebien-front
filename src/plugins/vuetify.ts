import 'vuetify/styles'
import '@mdi/font/css/materialdesignicons.css'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import { ar, fr } from 'vuetify/locale'

export const vuetify = createVuetify({
  components,
  directives,
  // La langue courante est pilotée par src/i18n ; `ar` s'affiche de droite à gauche
  locale: { locale: 'fr', fallback: 'fr', messages: { fr, ar }, rtl: { ar: true } },
})
