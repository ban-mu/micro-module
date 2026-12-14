import { mount } from './App'

// 独立运行入口：和宿主无关，直接挂到自己的 #root，basename 为 '/'
const container = document.getElementById('root')

mount(container, {
  user: '独立运行',
  onToast: (message) => window.alert(message),
  onNavigate: (path) => window.console.log('[react-pc] 请求跳转：', path)
})
