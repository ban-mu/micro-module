import { createRouter, createWebHistory } from 'vue-router'

/**
 * 每次挂载都新建 router，宿主反复进出时不会复用旧的 history 状态。
 * basePath 由调用方决定：独立运行是 '/'，被 home-pc 嵌入时是 '/vue-vite'。
 * 页面全部懒加载，Vite 会为每个路由单独产出 chunk。
 */
export function createAppRouter(basePath = '/') {
  return createRouter({
    history: createWebHistory(basePath),
    routes: [
      { path: '/', redirect: '/home' },
      {
        path: '/home',
        name: 'home',
        component: () => import('@/views/HomeView.vue'),
        meta: { title: '资产总览' }
      },
      {
        path: '/fund',
        name: 'fund',
        component: () => import('@/views/FundView.vue'),
        meta: { title: '基金列表' }
      },
      {
        path: '/activity-list',
        name: 'activityList',
        component: () => import('@/views/ActivityListView.vue'),
        meta: { title: '活动列表' }
      },
      {
        path: '/activity-detail',
        name: 'activityDetail',
        component: () => import('@/views/ActivityDetailView.vue'),
        meta: { title: '活动详情' }
      },
      {
        path: '/chat',
        name: 'chat',
        component: () => import('@/views/ChatView.vue'),
        meta: { title: '智能问答' }
      },
      { path: '/:pathMatch(.*)*', redirect: '/home' }
    ],
    scrollBehavior: () => ({ top: 0 })
  })
}
