import { createApp } from 'vue'
import App from './App.vue'
import { createAppRouter } from './router'
import './styles.css'

/**
 * 暴露给 home-pc 的入口，契约和 React 子应用一致：导出 mount / unmount。
 * - 被嵌入时 basePath 由宿主传入（/vue），子应用自己的路由挂在 /vue 下面；
 * - 独立运行时走 main.js，basePath 为 '/'。
 */
export function mount(container, props = {}) {
  const basePath = props.basePath || '/'
  const app = createApp(App, { user: props.user || '访客' })
  const router = createAppRouter(basePath)

  // 宿主能力通过 provide 下发，深层组件 inject 即可，不用层层传 props
  app.provide('hostProps', { ...props, basePath })

  app.use(router)
  app.mount(container)

  // 与 React 子应用对齐：宿主需要主动切页面时，用这里交出的 navigate
  props.onReady?.({ navigate: (path) => router.push(path), router })

  return app
}

export function unmount(app) {
  app?.unmount()
}
