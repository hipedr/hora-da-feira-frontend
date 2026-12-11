import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { library } from '@fortawesome/fontawesome-svg-core'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import App from './App.vue'
import router from './router'
import '@/styles/main.css'
import 'leaflet/dist/leaflet.css'

library.add()

createApp(App)
  .use(createPinia())
  .use(router)
  .component('FontAwesomeIcon', FontAwesomeIcon)
  .mount('#app')
