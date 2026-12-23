import { createRouter, createWebHistory } from 'vue-router'
import Home from './views/Home.vue'
import ReactEmbedded from './views/ReactEmbedded.vue'
import VueEmbedded from './views/VueEmbedded.vue'
import VueViteEmbedded from './views/VueViteEmbedded.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'home', component: Home },
    // 通配匹配 /react 以及 /react/detail 这类子应用内部路由：
    // 刷新、分享链接、浏览器前进后退都由这条路由兜住，再交给 React 按 basename 还原页面
    { path: '/react/:pathMatch(.*)*', name: 'react', component: ReactEmbedded },
    // Vue 子应用同理，basePath 是 /vue
    { path: '/vue/:pathMatch(.*)*', name: 'vue', component: VueEmbedded },
    // Vite 子应用的 basePath 是 /vue-vite，内部还有 /fund、/chat 等页面
    { path: '/vue-vite/:pathMatch(.*)*', name: 'vueVite', component: VueViteEmbedded }
  ]
})

export default router
