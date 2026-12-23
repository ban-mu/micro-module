<template>
  <section class="embedded">
    <header class="embedded-header">
      <div>
        <h2>嵌入 Vue Vite 子应用</h2>
        <p>
          当前路由 <code>{{ route.path }}</code>。这个子应用用 Vite 5 构建，经由
          <code>vite-plugin-federation</code> 输出 <code>remoteEntry.js</code>，挂载契约与前两个子应用一致。
        </p>
        <p class="embedded-metrics">
          路由懒加载 + vendor 手动分包 + gzip/brotli 预压缩；内部跳转会同步到地址栏，如
          <code>/vue-vite/fund</code>。
        </p>
      </div>
    </header>

    <div class="embedded-actions">
      <span>宿主控制子应用路由：</span>
      <button @click="goRemote('/vue-vite/fund')">跳到基金列表</button>
      <button @click="goRemote('/vue-vite/chat')">跳到智能问答</button>
      <button @click="goRemote('/vue-vite')">回子应用首页</button>
    </div>

    <RemoteApp app-name="vueVite" :app-props="appProps" @loaded="onLoaded" @error="onRemoteError" />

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
const remoteNav = ref(null)
let toastTimer = null

const appProps = {
  user: '张三',
  theme: 'light',
  basePath: '/vue-vite',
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

function goRemote(path) {
  router.push(path)
  remoteNav.value?.(path.replace('/vue-vite', '') || '/home')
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
  max-width: 780px;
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

.embedded-metrics {
  margin: 6px 0 0;
  font-size: 12px;
  color: #8a919f;
}

.embedded-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 14px;
  font-size: 13px;
  color: #5c6370;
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
