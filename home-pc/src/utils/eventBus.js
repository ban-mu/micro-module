/**
 * 跨应用事件总线（与 react-pc/src/eventBus.js 保持同一份契约）。
 * 两个应用独立构建、不共享依赖，没法 import 同一个实例，所以用 window 自定义事件当通道：
 * - 事件名统一带 mf: 前缀，避免和宿主已有的原生事件撞名；
 * - payload 放进 CustomEvent 的 detail；
 * - 订阅方必须拿到返回的取消函数，在卸载时调用，否则切换路由会重复触发。
 */
const PREFIX = 'mf:'

export function emit(event, detail) {
  window.dispatchEvent(new CustomEvent(PREFIX + event, { detail }))
}

export function on(event, handler) {
  const type = PREFIX + event
  const listener = (e) => handler(e.detail)
  window.addEventListener(type, listener)
  return () => window.removeEventListener(type, listener)
}
