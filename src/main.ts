import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import { vuetify } from './plugins/vuetify'
import { wakeUpServer } from './service/healthService'
import '@fontsource-variable/figtree'
import './assets/main.css' // continet les tailwind.css
import 'leaflet/dist/leaflet.css' // Feuille de style Leaflet

const app = createApp(App)

app.use(createPinia())
app.use(router)
app.use(vuetify) // 👈 OBLIGATOIRE

// Non attendu : l'application s'affiche pendant que le serveur se réveille
void wakeUpServer()

app.mount('#app')
