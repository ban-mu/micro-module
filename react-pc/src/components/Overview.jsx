import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { App as AntdApp, Button, Modal } from 'antd'

export default function Overview({ user, onToast, onNavigate }) {
  // 共享数字和登录态由 App 层维护，通过 Outlet context 下发，避免层层传 props
  const bus = useOutletContext()
  const [modalOpen, setModalOpen] = useState(false)
  // 全局事件和定时器：两套应用各自监听 window，互不覆盖，但必须各自清理
  const [width, setWidth] = useState(window.innerWidth)
  const [tick, setTick] = useState(0)
  const { message } = AntdApp.useApp()

  useEffect(() => {
    const handleResize = () => setWidth(window.innerWidth)
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  useEffect(() => {
    const timer = setInterval(() => setTick((value) => value + 1), 1000)
    return () => clearInterval(timer)
  }, [])

  // 宿主通过 window 自定义事件让子应用弹窗，演示跨应用通信的另一种方式
  useEffect(() => {
    const handleOpen = () => setModalOpen(true)
    window.addEventListener('demo:react-modal', handleOpen)
    return () => window.removeEventListener('demo:react-modal', handleOpen)
  }, [])

  return (
    <section className="react-pc-card">
      <p>当前用户：{user}。这里是概览页，用来证明 React 的状态在宿主页面里正常工作。</p>
      <p className="react-pc-metrics">
        窗口宽度：{width}px，轮询计数：{tick}s
      </p>

      <div className="react-pc-counter">
        <strong>{bus?.count ?? 0}</strong>
        <button onClick={() => bus?.bump(1)}>事件总线 +1</button>
        <button onClick={() => bus?.bump(-1)}>事件总线 -1</button>
      </div>
      <p className="react-pc-metrics">
        这个数字和 Vue 宿主共用一条事件总线：点哪边，两边同时变。
      </p>

      <div className="react-pc-actions">
        <Button type="primary" onClick={() => setModalOpen(true)}>
          打开 antd Modal
        </Button>
        <Button onClick={() => message.success('来自 React 子应用的 antd message')}>antd message</Button>
      </div>

      <div className="react-pc-actions">
        <button onClick={() => onToast?.(`React 收到点击，当前共享数字 ${bus?.count ?? 0}`)}>调用宿主的 toast</button>
        <button onClick={() => onNavigate?.('/')}>回到 Vue 首页</button>
      </div>

      <Modal
        title="React 子应用的弹窗"
        open={modalOpen}
        onOk={() => setModalOpen(false)}
        onCancel={() => setModalOpen(false)}
        okText="知道了"
        cancelText="关闭"
      >
        <p>这个弹窗通过 portal 挂到 document.body，已经不在 .react-pc-root 容器里。</p>
        <p>类名前缀是 react-ant，和宿主 ant-design-vue 的 ant 不冲突。</p>
      </Modal>
    </section>
  )
}
