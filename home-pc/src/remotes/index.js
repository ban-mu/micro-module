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
  }

  // 未来再加子应用，同样只需要在 remotes 配置地址 + 这里加一条：
  // reportVue: {
  //   name: 'reportVue',
  //   title: '报表子应用',
  //   description: 'Vue 子应用',
  //   load: () => import('reportVue/App')
  // }
}
