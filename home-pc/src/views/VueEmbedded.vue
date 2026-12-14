<template>
  <section class="embedded">
    <header class="embedded-header">
      <div>
        <h2>嵌入 Vue 子应用</h2>
        <p>
          当前路由 <code>{{ route.path }}</code>。它和 React 子应用一样独立打包、独立发布，只是技术栈换成了
          Vue；内部跳转会同步到地址栏，如 <code>/vue/detail</code>。
        </p>
        <p class="embedded-metrics">
          宿主和子应用各有一份 Vue 实例，CSS、全局状态互不影响，靠类名前缀和作用域隔离。
        </p>
      </div>
    </header>

    <div class="embedded-actions">
      <span>宿主控制子应用路由：</span>
      <button @click="goRemote('/vue/detail')">跳到 Vue 详情</button>
      <button @click="goRemote('/vue')">回 Vue 概览</button>
    </div>

    <RemoteApp app-name="vuePc" :app-props="appProps" @loaded="onLoaded" @error="onRemoteError" />

    <transition name="fade">
      <div v-if="toast" class="toast">{{ toast }}</div>
    </transition>
  </section>
</template>

<script setup>
import { onBeforeUnmount, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import RemoteApp from '../components/RemoteApp.vue'

const route = useRoute()
const router = useRouter()

const toast = ref('')
// 子应用挂载后交出来的 navigate，宿主用来主动切它的页面
const remoteNav = ref(null)
let toastTimer = null

const appProps = {
  user: '张三',
  theme: 'light',
  basePath: '/vue',
  onReady: (api) => {
    remoteNav.value = api.navigate
  },
  onToast: (message) => {
    toast.value = message
    clearTimeout(toastTimer)
    toastTimer = setTimeout(() => {
      toast.value = ''
    }, 2400)
  },
  onNavigate: (path) => router.push(path)
}

// 和 React 子应用一样的处理：宿主 push 走的是 pushState，子应用 router 感知不到，需要再通知一次
function goRemote(path) {
  router.push(path)
  remoteNav.value?.(path.replace('/vue', '') || '/')
}

function onLoaded(name) {
  console.log(`[home-pc] 子应用已挂载：${name}`)
}

function onRemoteError(err) {
  console.error('[home-pc] 子应用加载失败', err)
}

onBeforeUnmount(() => {
  clearTimeout(toastTimer)
  remoteNav.value = null
})
</script>

<style scoped>
.embedded-header {
  margin-bottom: 16px;
}

.embedded-header h2 {
  margin: 0 0 6px;
  font-size: 20px;
}

.embedded-header p {
  margin: 0;
  max-width: 760px;
  font-size: 13px;
  line-height: 1.8;
  color: #5c6370;
}

.embedded-header code {
  background: #eef1f6;
  border-radius: 4px;
  padding: 1px 5px;
  font-size: 12px;
}

.embedded-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 14px;
  font-size: 13px;
  color: #5c6370;
}

.embedded-metrics {
  margin: 6px 0 0;
  font-size: 12px;
  color: #8a919f;
}

.embedded-actions button {
  border: 1px solid #d7dbe5;
  background: #fff;
  border-radius: 6px;
  padding: 5px 12px;
  cursor: pointer;
  font-size: 13px;
}

.embedded-actions button:hover {
  border-color: #2f9e6b;
  color: #2f9e6b;
}

.toast {
  position: fixed;
  left: 50%;
  bottom: 40px;
  transform: translateX(-50%);
  background: rgba(31, 35, 41, 0.9);
  color: #fff;
  font-size: 13px;
  padding: 9px 18px;
  border-radius: 8px;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
