import { Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import Overview from './components/Overview'
import Detail from './components/Detail'
import NotFound from './components/NotFound'

/**
 * 路由表集中在这一个文件：新增页面 = 加一条 Route + 在 components 下加组件。
 * Layout 作为父路由承载导航和 Outlet，并通过 Outlet context 把共享状态下发给子路由。
 */
export default function AppRoutes({ user, onToast, onNavigate, bus }) {
  return (
    <Routes>
      <Route element={<Layout user={user} bus={bus} />}>
        <Route index element={<Overview user={user} onToast={onToast} onNavigate={onNavigate} />} />
        <Route path="detail" element={<Detail user={user} onToast={onToast} />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
