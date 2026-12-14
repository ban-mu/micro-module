import { createApp } from 'vue'
import App from './App.vue'
import { createAppRouter } from './router'
import './styles.css'

// 独立运行：basePath 为 '/'，地址形如 /detail
createApp(App, { user: '独立运行' })
  .use(createAppRouter('/'))
  .mount('#app')
