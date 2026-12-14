# webpack5 联邦模块微前端示例

三个独立应用：

- `home-pc`：Vue 3 + Vue Router 宿主，负责整站布局、路由、公共样式。
- `react-pc`：React 18 子应用，可独立运行，也通过 `remoteEntry.js` 暴露 `mount/unmount` 供宿主嵌入（3001）。
- `vue-pc`：Vue 3 子应用，同样独立运行、独立发布，挂载契约与 `react-pc` 完全一致（3002）。

所有应用**不共享任何依赖**，各自打包、各自发布，宿主只在运行时把远程模块拉下来挂载。这是「Vue 站点需要嵌入若干独立页面」场景下最省心的接法。

## 运行

```bash
npm run install:all   # 一次性装三个应用的依赖
npm run dev           # 一键启动三个应用（concurrently，日志带 [react]/[vue]/[home] 前缀）
```

启动后访问 `http://localhost:3000`，点导航里的「React 子应用 / Vue 子应用」查看嵌入效果。

需要单独调试某个应用时，仍然可以分三个终端跑：

```bash
npm run dev:react   # http://localhost:3001  独立运行 React 页面
npm run dev:vue     # http://localhost:3002  独立运行 Vue 子应用
npm run dev:home    # http://localhost:3000  宿主
```

`npm run dev` 用的是 `concurrently -k`，按 `Ctrl+C` 会一起停掉三个进程。

生产构建：`npm run build`，产物分别在 `react-pc/dist`、`vue-pc/dist` 和 `home-pc/dist`。

## 关键设计

| 关注点 | 做法 |
| --- | --- |
| 子应用入口 | `react-pc` / `vue-pc` 都通过 `exposes` 暴露 `./App`，导出 `mount(container, props)` / `unmount(root)` |
| Vue 子应用 | `vue-pc` 自带一份 Vue 实例和自己的 router（`createWebHistory(basePath)`），宿主用 `provide/inject` 下发数据与回调 |
| 事件总线 | 两个应用各有一份 `eventBus.js`（契约一致，不共享实例），基于 `window` 的 `CustomEvent`，事件名统一 `mf:` 前缀；`counter-changed` 同步共享数字，`on()` 返回取消函数，卸载时调用 |
| 宿主接入 | `home-pc` 的 `remotes` 配置远程地址，`RemoteApp.vue` 动态 `import` 后挂载到自己的容器 |
| 独立运行 | `react-pc` 的 `index.jsx` 用自己的 `#root` 挂载，与宿主无关 |
| 依赖共享 | 双方 `shared: {}`，React / Vue / 业务库各自打包，版本互不影响 |
| 通信 | `props` 为主：宿主传 `user / theme / onToast / onNavigate`，子应用通过回调把事件抛回宿主；跨应用广播走事件总线 |
| 样式 | 子应用所有类名挂在 `.react-pc-root` 下，不引 reset、不写全局选择器 |
| 弹窗层级 | 子应用 antd 配 `prefixCls="react-ant"` 和 `zIndexPopupBase: 2000`，宿主 Ant Design Vue 用默认 `ant`；两边都 portal 到 body，同时打开时子应用在上 |
| 全局事件 | resize / setInterval 两边各监听各的，不会互相覆盖；但必须在卸载时 `removeEventListener` / `clearInterval`，否则切换路由会累积 |
| 规范约束 | 两个应用都配了 ESLint，`no-restricted-syntax` 禁止 `window.xxx = ...` / `globalThis.xxx = ...`；确需挂全局时只走 `src/bridge.js` 统一出口，`npm run lint` 校验 |
| 路由 | URL 驱动：子应用用 `BrowserRouter` / `createWebHistory` + basename（`/react`、`/vue`），内部跳转会同步到地址栏，如 `/react/detail`；宿主用 `/react/:pathMatch(.*)*`、`/vue/:pathMatch(.*)*` 兜住并回退到 `index.html`，刷新和分享链接都能还原 |
| 宿主跳子应用页面 | React Router 只监听 `popstate`，感知不到 Vue Router 的 `push`。子应用挂载时通过 `onReady` 交出 `navigate`，宿主先 `router.push` 改地址，再调 `navigate(path, { replace: true })` 同步内部状态 |
| 兜底 | 远程加载失败显示错误占位并提供重试，不影响宿主其他路由 |
| 卸载 | 路由离开时调用 `unmount(root)`，清掉 React root 和副作用 |

## 新增一个子应用

1. 在 `home-pc/webpack.config.js` 的 `remotes` 里加一项，例如 `reportVue: 'reportVue@http://localhost:3002/remoteEntry.js'`。
2. 在 `home-pc/src/remotes/index.js` 注册 `load: () => import('reportVue/App')`。
3. 需要新路由时在 `router.js` 加一条，页面里复用 `RemoteApp.vue`。

子应用侧只要暴露 `./App` 并导出 `mount/unmount`，Vue 或 React 都可以。

## 上生产要注意

- `remoteEntry.js` 不要长缓存，异步 chunk 用 hash 长缓存；或者按版本目录发布（`/react-pc/1.2.3/remoteEntry.js`），旧目录保留几个版本再清理。
- 子应用 `publicPath` 用 `'auto'`，异步 chunk 会按 `remoteEntry.js` 所在地址解析；如果写成 `'/'`，宿主会去自己的域名下找 chunk，直接 404。走独立 CDN 时可改成显式地址。
- 子应用独立域名时，服务端要允许跨域拉取 `remoteEntry.js`；`devServer` 里的 `Access-Control-Allow-Origin` 只是本地调试用。
- 子应用内部若用真实路由，需要约定 basename，并让宿主服务端把未知路径回退到 `index.html`。
