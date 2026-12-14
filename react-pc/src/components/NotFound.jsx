import { useLocation, useNavigate } from 'react-router-dom'

export default function NotFound() {
  const location = useLocation()
  const navigate = useNavigate()

  return (
    <section className="react-pc-card">
      <p>页面不存在：{location.pathname}</p>
      <button onClick={() => navigate('/')}>回到概览</button>
    </section>
  )
}
