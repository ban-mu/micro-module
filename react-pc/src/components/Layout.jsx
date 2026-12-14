import { NavLink, Outlet, useLocation } from 'react-router-dom'

export default function Layout({ user, bus }) {
  const location = useLocation()

  return (
    <div className="react-pc-root">
      <header className="react-pc-header">
        <div>
          <h3>React 子应用</h3>
          <p className="react-pc-sub">独立打包 / 独立发布 / 被 home-pc 通过 remoteEntry.js 嵌入</p>
        </div>
        <span className="react-pc-user">当前用户：{user}</span>
      </header>

      <div className="react-pc-body">
        <nav className="react-pc-nav">
          <NavLink to="/" end className={({ isActive }) => (isActive ? 'active' : '')}>
            概览
          </NavLink>
          <NavLink to="/detail" className={({ isActive }) => (isActive ? 'active' : '')}>
            详情
          </NavLink>
          <span className="react-pc-path">path: {location.pathname}</span>
        </nav>

        <div className="react-pc-content">
          <Outlet context={bus} />
        </div>
      </div>
    </div>
  )
}
