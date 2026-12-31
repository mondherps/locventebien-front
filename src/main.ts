import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import { vuetify } from './plugins/vuetify'
import { i18n } from './i18n'
import { wakeUpServer } from './service/healthService'
import '@fontsource-variable/figtree'
// Figtree n'a pas de lettres arabes ; le navigateur ne télécharge ces fichiers que s'il y en a
import '@fontsource/ibm-plex-sans-arabic/arabic-400.css'
import '@fontsource/ibm-plex-sans-arabic/arabic-500.css'
import '@fontsource/ibm-plex-sans-arabic/arabic-600.css'
import '@fontsource/ibm-plex-sans-arabic/arabic-700.css'
import './assets/main.css' // continet les tailwind.css
import 'leaflet/dist/leaflet.css' // Feuille de style Leaflet

const app = createApp(App)

app.use(createPinia())
app.use(router)
app.use(i18n)
app.use(vuetify) // 👈 OBLIGATOIRE

// Non attendu : l'application s'affiche pendant que le serveur se réveille
void wakeUpServer()

app.mount('#app')
