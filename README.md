# webpack5 + Vite 联邦模块微前端示例

四个独立应用：

- `home-pc`：Vue 3 + Vue Router 宿主，负责整站布局、路由、公共样式。
- `react-pc`：React 18 子应用，可独立运行，也通过 `remoteEntry.js` 暴露 `mount/unmount` 供宿主嵌入（3001）。
- `vue-pc`：Vue 3 子应用，同样独立运行、独立发布，挂载契约与 `react-pc` 完全一致（3002）。
- `vue-vite`：Vue 3 + Vite 5 + Less + axios 子应用，演示 Vite 下的路由懒加载、手动分包、gzip/brotli 压缩，以及 Vite 远程模块如何接进 webpack 宿主（3003）。

所有应用**不共享任何依赖**，各自打包、各自发布，宿主只在运行时把远程模块拉下来挂载。这是「Vue 站点需要嵌入若干独立页面」场景下最省心的接法。

## 运行

```bash
npm run install:all   # 一次性装四个应用的依赖
npm run dev           # 一键启动四个应用（concurrently，日志带 [react]/[vue]/[vuevite]/[home] 前缀）
```

启动后访问 `http://localhost:3000`，点导航里的「React 子应用 / Vue 子应用 / Vue Vite 子应用」查看嵌入效果。

`vue-vite` 的 `dev` 命令不是 `vite dev`，而是 `vite build` + `vite build --watch` + `vite preview`：联邦插件只在构建产物里生成 `remoteEntry.js`，dev server 不提供这个文件，宿主会加载失败。所以首次启动会先完整构建一次，之后的改动由 `--watch` 增量重打包。

需要单独调试某个应用时，仍然可以分四个终端跑：

```bash
npm run dev:react    # http://localhost:3001  独立运行 React 页面
npm run dev:vue      # http://localhost:3002  独立运行 Vue 子应用
npm run dev:vuevite  # http://localhost:3003  构建 + 监听 + preview，可被宿主加载
npm run dev:home     # http://localhost:3000  宿主
```

只想调 `vue-vite` 自己的页面、不需要接宿主时，用 Vite 原生 dev server 更快：

```bash
npm --prefix vue-vite run dev   # 热更新，但此时没有 remoteEntry.js
```

`npm run dev` 用的是 `concurrently -k`，按 `Ctrl+C` 会一起停掉四个进程。

生产构建：`npm run build`，产物分别在 `react-pc/dist`、`vue-pc/dist`、`vue-vite/dist` 和 `home-pc/dist`。

## 关键设计

| 关注点 | 做法 |
| --- | --- |
| 子应用入口 | `react-pc` / `vue-pc` 都通过 `exposes` 暴露 `./App`，导出 `mount(container, props)` / `unmount(root)` |
| Vue 子应用 | `vue-pc` 自带一份 Vue 实例和自己的 router（`createWebHistory(basePath)`），宿主用 `provide/inject` 下发数据与回调 |
| 事件总线 | `react-pc` / `vue-pc` 各有一份 `eventBus.js`（契约一致，不共享实例），基于 `window` 的 `CustomEvent`，事件名统一 `mf:` 前缀；`counter-changed` 同步共享数字，`on()` 返回取消函数，卸载时调用 |
| 宿主接入 | `home-pc` 的 `remotes` 配置远程地址，`RemoteApp.vue` 动态 `import` 后挂载到自己的容器 |
| 独立运行 | `react-pc` 的 `index.jsx` 用自己的 `#root` 挂载，与宿主无关 |
| 依赖共享 | 双方 `shared: {}`，React / Vue / 业务库各自打包，版本互不影响 |
| 通信 | `props` 为主：宿主传 `user / theme / onToast / onNavigate`，子应用通过回调把事件抛回宿主；跨应用广播走事件总线 |
| 样式 | 子应用所有类名挂在 `.react-pc-root` 下，不引 reset、不写全局选择器 |
| 弹窗层级 | 子应用 antd 配 `prefixCls="react-ant"` 和 `zIndexPopupBase: 2000`，宿主 Ant Design Vue 用默认 `ant`；两边都 portal 到 body，同时打开时子应用在上 |
| 全局事件 | resize / setInterval 两边各监听各的，不会互相覆盖；但必须在卸载时 `removeEventListener` / `clearInterval`，否则切换路由会累积 |
| 规范约束 | `react-pc` / `vue-pc` 都配了 ESLint，`no-restricted-syntax` 禁止 `window.xxx = ...` / `globalThis.xxx = ...`；确需挂全局时只走 `src/bridge.js` 统一出口，`npm run lint` 校验 |
| 路由 | URL 驱动：子应用用 `BrowserRouter` / `createWebHistory` + basename（`/react`、`/vue`、`/vue-vite`），内部跳转会同步到地址栏，如 `/react/detail`；宿主用 `/react/:pathMatch(.*)*`、`/vue/:pathMatch(.*)*`、`/vue-vite/:pathMatch(.*)*` 兜住并回退到 `index.html`，刷新和分享链接都能还原 |
| Vite 子应用 | `vue-vite` 用 Vite 5 构建，五个路由（`/home`、`/fund`、`/activity-list`、`/activity-detail`、`/chat`）全部懒加载，每个页面单独成 chunk；`activity-detail` 走 `?id=xxx` 查询参数 |
| Vite 远程接入 | Vite 产出的 `remoteEntry.js` 是原生 ESM，webpack 的远程容器会按普通脚本执行并报语法错误，因此它不在 `remotes` 里注册，而是用 `import(/* webpackIgnore: true */ url)` 让浏览器原生加载，再调联邦协议里的 `get('./App')` 取模块 |
| Vite 分包与压缩 | `manualChunks` 把 vue / antd / echarts / pdf / lottie / markdown / lodash / axios 各拆一个 vendor 包；文件名全部带 hash；`vite-plugin-compression` 同时产 `.gz` 与 `.br`（阈值 10KB） |
| Vite 样式注入 | 远程 CSS 由 `remoteEntry.js` 运行时插 `<link>`，地址按 `base + 文件名` 拼接，所以 CSS 必须输出到 dist 根目录（本项目 `assetFileNames` 已处理），落在 `assets/` 下会 404 并被浏览器 ORB 拦掉 |
| Vite 依赖 | echarts 按需注册（`Line/Bar/Pie` + `CanvasRenderer`）；ant-design-vue 用 `unplugin-vue-components` 按需引入；axios 用自定义 adapter 顶掉网络请求，删掉一行即可接真实接口 |
| 宿主跳子应用页面 | React Router 只监听 `popstate`，感知不到 Vue Router 的 `push`。子应用挂载时通过 `onReady` 交出 `navigate`，宿主先 `router.push` 改地址，再调 `navigate(path, { replace: true })` 同步内部状态 |
| 兜底 | 远程加载失败显示错误占位并提供重试，不影响宿主其他路由 |
| 卸载 | 路由离开时调用 `unmount(root)`，清掉 React root 和副作用 |

## 新增一个子应用

webpack 构建的子应用（和 `react-pc` / `vue-pc` 一样）：

1. 在 `home-pc/webpack.config.js` 的 `remotes` 里加一项，例如 `reportVue: 'reportVue@http://localhost:3002/remoteEntry.js'`。
2. 在 `home-pc/src/remotes/index.js` 注册 `load: () => import('reportVue/App')`。
3. 需要新路由时在 `router.js` 加一条，页面里复用 `RemoteApp.vue`。

Vite 构建的子应用（和 `vue-vite` 一样），第 1 步换成原生 `import()`：

```js
// src/remotes/index.js
load: async () => {
  const entry = await import(/* webpackIgnore: true */ 'http://localhost:3003/assets/remoteEntry.js')
  const factory = await entry.get('./App')
  return factory()
}
```

其余两步（路由、导航）不变。两种子应用侧都只要暴露 `./App` 并导出 `mount/unmount`，Vue 或 React 都可以。

Vite 侧对应配置是 `@originjs/vite-plugin-federation`：`exposes: { './App': './src/bootstrap.js' }`，`shared: []` 表示不共享依赖。

## 上生产要注意

- `remoteEntry.js` 不要长缓存，异步 chunk 用 hash 长缓存；或者按版本目录发布（`/react-pc/1.2.3/remoteEntry.js`），旧目录保留几个版本再清理。
- 子应用 `publicPath` 用 `'auto'`，异步 chunk 会按 `remoteEntry.js` 所在地址解析；如果写成 `'/'`，宿主会去自己的域名下找 chunk，直接 404。走独立 CDN 时可改成显式地址。
- 子应用独立域名时，服务端要允许跨域拉取 `remoteEntry.js`；`devServer` 里的 `Access-Control-Allow-Origin` 只是本地调试用。
- 子应用内部若用真实路由，需要约定 basename，并让宿主服务端把未知路径回退到 `index.html`。
- Vite 子应用的 `base` 必须是绝对地址（本地 `http://localhost:3003/`，生产换成 CDN 域名），否则它产出的 chunk、样式、PDF 等静态资源会拼到宿主域名下，直接 404；地址通过 `VUE_VITE_REMOTE_ORIGIN` 环境变量覆盖。
- Vite 的 `.gz` / `.br` 只是预压缩文件，nginx 需要开 `gzip_static on;`（brotli 则 `brotli_static on;`）才会使用，否则仍返回源文件。
- Vite 远程的 `remoteEntry.js` 同样不要长缓存；它内部引用的 chunk 文件名带 hash，可以长缓存。
