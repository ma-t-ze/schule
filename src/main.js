import { createApp } from 'vue'
import PrimeVue from 'primevue/config'
import Aura from '@primeuix/themes/aura'
import App from './App.vue'
import store from './store'
import router from './router'
import { installNewTabLinks } from './navigation/newTabLinks'
import { loadStyleKit, migrateLegacyStyleKit } from './styles/styleKit'

loadStyleKit()
migrateLegacyStyleKit()

const app = createApp(App)
app.use(PrimeVue, {
  theme: {
    preset: Aura,
    options: { darkModeSelector: '.prime-dark' }
  }
})

app.use(router)
app.use(store)

const removeNewTabLinks = installNewTabLinks()
if (import.meta.hot) import.meta.hot.dispose(removeNewTabLinks)

app.mount('#app')

window.addEventListener('gesturestart', e => e.preventDefault())
window.addEventListener('gesturechange', e => e.preventDefault())
window.addEventListener('gestureend', e => e.preventDefault())
