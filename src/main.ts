import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { library } from '@fortawesome/fontawesome-svg-core'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import App from './App.vue'
import router from './router'
import { useProducerStore } from '@/stores/producer'
import { useInsightsStore } from '@/stores/insights'
import '@/styles/main.css'
import 'leaflet/dist/leaflet.css'

library.add()

const pinia = createPinia()
const app = createApp(App)

app.use(pinia)

// Aplica no catálogo público os ajustes salvos pelo painel do produtor
// (preço, estoque, status, produtos, cestas e perfil da fazenda).
useProducerStore(pinia)

// Banco local (SQLite/WASM) com o histórico que alimenta as recomendações.
void useInsightsStore(pinia).initialize()

app.use(router)
app.component('FontAwesomeIcon', FontAwesomeIcon)
app.mount('#app')
