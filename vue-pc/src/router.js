import { createRouter, createWebHistory } from 'vue-router'
import Overview from './views/Overview.vue'
import Detail from './views/Detail.vue'

/**
 * 每次挂载都新建一个 router，避免宿主反复进出时复用旧的 history 状态。
 * basePath 决定地址前缀：独立运行是 '/'，被 home-pc 嵌入时是 '/vue'。
 */
export function createAppRouter(basePath = '/') {
  return createRouter({
    history: createWebHistory(basePath),
    routes: [
      { path: '/', name: 'overview', component: Overview },
      { path: '/detail', name: 'detail', component: Detail },
      { path: '/:pathMatch(.*)*', redirect: '/' }
    ]
  })
}
