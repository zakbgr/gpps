import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import pinia from './stores'

// Temporarily comment out Sass and Font Awesome
// import '@/assets/styles/main.scss'
// import { library } from '@fortawesome/fontawesome-svg-core'
// import { fas } from '@fortawesome/free-solid-svg-icons'
// import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
// library.add(fas)

const app = createApp(App)

// app.component('FontAwesomeIcon', FontAwesomeIcon)
app.use(router)
app.use(pinia)
app.mount('#app')