import { createApp } from 'vue'
import App from './App.vue'
import { createAppRouter } from './router'
import { installMarkdown } from './plugins/markdown'
import './styles/index.less'

/**
 * 暴露给 home-pc 的联邦入口，契约和 react-pc / vue-pc 一致：导出 mount / unmount。
 * 宿主通过 remotes 拉取 remoteEntry.js 后调用 mount(container, props)。
 */
export function mount(container, props = {}) {
  const basePath = props.basePath || '/'
  const app = createApp(App, { user: props.user || '访客' })
  const router = createAppRouter(basePath)

  app.provide('hostProps', { ...props, basePath })
  app.use(router)
  installMarkdown(app)
  app.mount(container)

  // 宿主需要主动切页面时用这里交出去的 navigate，避免直接操作子应用的 history
  props.onReady?.({ navigate: (path) => router.push(path), router })

  return app
}

export function unmount(app) {
  app?.unmount()
}
