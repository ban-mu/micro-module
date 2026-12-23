/**
 * 子应用注册表：新增一个远程应用只需要加一条记录。
 * load 必须是静态字符串的 import()，webpack 才能在构建期把远程模块接进来。
 */
export const remoteApps = {
  reactPc: {
    name: 'reactPc',
    title: 'React 子应用',
    description: '独立仓库、独立构建、独立发布，通过 remoteEntry.js 嵌入',
    load: () => import('reactPc/App')
  },
  vuePc: {
    name: 'vuePc',
    title: 'Vue 子应用',
    description: '同样是独立应用，只是技术栈换成 Vue，挂载方式完全一致',
    load: () => import('vuePc/App')
  },
  vueVite: {
    name: 'vueVite',
    title: 'Vue Vite 子应用',
    description: 'Vue 3 + Vite 构建，经 vite-plugin-federation 输出 ESM 版 remoteEntry',
    // Vite 产出的 remoteEntry 是原生 ESM，webpack 的远程容器会把它当普通脚本执行而报错，
    // 所以这里用 webpackIgnore 交给浏览器原生 import()，再走联邦协议里的 get() 取模块。
    load: async () => {
      const entry = await import(
        /* webpackIgnore: true */ 'http://localhost:3003/assets/remoteEntry.js'
      )
      const factory = await entry.get('./App')
      return factory()
    }
  }

  // 未来再加子应用，同样只需要在 remotes 配置地址 + 这里加一条：
  // reportVue: {
  //   name: 'reportVue',
  //   title: '报表子应用',
  //   description: 'Vue 子应用',
  //   load: () => import('reportVue/App')
  // }
}
