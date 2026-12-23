import { createApp } from 'vue'
import App from './App.vue'
import { createAppRouter } from './router'
import { installMarkdown } from './plugins/markdown'
import './styles/index.less'

// 独立运行：basePath 为 '/'，地址形如 /home、/activity-detail?id=act-1002
const app = createApp(App, { user: '独立运行' })
app.use(createAppRouter('/'))
installMarkdown(app)
app.mount('#app')
