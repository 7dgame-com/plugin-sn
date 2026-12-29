import { createApp, watchEffect } from 'vue'
import 'element-plus/es/components/base/style/css'
import 'element-plus/theme-chalk/dark/css-vars.css'
import App from './App.vue'
import router from './router'
import i18n from './i18n'
import './composables/useTheme'
import './styles/index.css'

watchEffect(() => {
  document.documentElement.lang = i18n.global.locale.value
})
// Install the host bridge before waiting for the first lazy business route.
createApp(App).use(i18n).use(router).mount('#app')
