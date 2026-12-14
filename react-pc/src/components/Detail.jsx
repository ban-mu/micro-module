export default function Detail({ user, onToast }) {
  return (
    <section className="react-pc-card">
      <p>详情页。这是 React 应用内部的第二个路由，切换时由 React Router 接管。</p>
      <ul>
        <li>独立运行 basename 是 /，地址是 /detail</li>
        <li>嵌入时 basename 是 /react，地址是 /react/detail，刷新仍停在这里</li>
        <li>当前用户：{user}</li>
      </ul>
      <div className="react-pc-actions">
        <button onClick={() => onToast?.('详情页也可以回调宿主')}>调用宿主的 toast</button>
      </div>
    </section>
  )
}
