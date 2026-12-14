import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, useNavigate } from 'react-router-dom'
import { App as AntdApp, ConfigProvider } from 'antd'
import AppRoutes from './router'
import { emit, on } from './eventBus'
import './app.css'

/**
 * URL 驱动：子应用内部路由直接反映在地址栏。
 * - 独立运行：basePath = '/'，地址形如 /detail
 * - 被 home-pc 嵌入：basePath = '/react'，地址形如 /react/detail
 * 刷新或分享链接时，宿主服务端回退到 index.html，Vue 路由匹配 /react/*，React 再按 basename 还原当前页面。
 */
export default function App({ user = '访客', basePath = '/', onToast, onNavigate, onReady } = {}) {
  return (
    // prefixCls 与宿主 ant-design-vue 的 ant 前缀分开；zIndexPopupBase 抬高一层，避免弹窗互相压住
    <ConfigProvider prefixCls="react-ant" theme={{ zIndexPopupBase: 2000 }}>
      <AntdApp>
        <BrowserRouter basename={basePath}>
          <HostNavigateBridge onReady={onReady} />
          <AppShell user={user} onToast={onToast} onNavigate={onNavigate} />
        </BrowserRouter>
      </AntdApp>
    </ConfigProvider>
  )
}

/**
 * 共享数字放在这里，通过事件总线和宿主同步。
 * 订阅必须在卸载时取消，否则切路由后 old listener 仍会改已卸载组件的 state。
 */
function AppShell({ user, onToast, onNavigate }) {
  const [count, setCount] = useState(0)

  useEffect(() => {
    const offCounter = on('counter-changed', ({ value }) => setCount(value))
    return () => offCounter()
  }, [])

  const bus = {
    count,
    // 只广播、不直接改状态，让两边走同一套处理逻辑，避免行为不一致
    bump(delta = 1) {
      emit('counter-changed', { value: count + delta, source: 'react' })
    }
  }

  return <AppRoutes user={user} onToast={onToast} onNavigate={onNavigate} bus={bus} />
}

/**
 * React Router 只监听 popstate，Vue Router 的 push 它感知不到。
 * 宿主需要主动跳子应用页面时，从这里拿 navigate，先让 Vue 改地址，再调 navigate(..., { replace: true }) 同步内部状态。
 */
function HostNavigateBridge({ onReady }) {
  const navigate = useNavigate()

  useEffect(() => {
    onReady?.({ navigate })
  }, [navigate, onReady])

  return null
}

/** 宿主调用：把 React 应用挂到指定容器上，返回 root 句柄用于卸载 */
export function mount(container, props) {
  const root = createRoot(container)
  root.render(<App {...props} />)
  return root
}

/** 宿主路由离开时调用，避免 React root 和副作用残留 */
export function unmount(root) {
  root?.unmount()
}
