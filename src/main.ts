import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import { vuetify } from './plugins/vuetify'
import './assets/main.css' // continet les tailwind.css
import 'leaflet/dist/leaflet.css' // Feuille de style Leaflet

const app = createApp(App)

app.use(createPinia())
app.use(router)
app.use(vuetify) // 👈 OBLIGATOIRE

app.mount('#app')
