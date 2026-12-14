/* eslint-disable no-restricted-syntax */
/**
 * 全局挂载的唯一出口。
 * 业务代码里直接写 window.xxx 会被 lint 拦住，确实需要暴露时统一走这里，
 * 并且键名带固定前缀，排查时一眼能看出归属。
 */
const NAMESPACE = '__coza_react__'

export function expose(key, value) {
  window[NAMESPACE] = window[NAMESPACE] || {}
  window[NAMESPACE][key] = value
}

export function read(key) {
  return window[NAMESPACE]?.[key]
}

// 示例：把当前应用版本挂出去，宿主排查线上问题时可以读
expose('version', '1.0.0')
