<template>
  <section class="embedded">
    <header class="embedded-header">
      <div>
        <h2>嵌入 React 子应用</h2>
        <p>
          当前路由 <code>{{ route.path }}</code>。子应用内部跳转会同步到地址栏（如
          <code>/react/detail</code>），刷新或分享链接后仍停在同一页。
        </p>
        <p class="embedded-metrics">
          宿主窗口宽度：{{ width }}px，宿主轮询计数：{{ tick }}s（子应用也各自监听 resize 和 setInterval）
        </p>
      </div>
    </header>

    <div class="embedded-actions">
      <span>宿主控制子应用路由：</span>
      <button @click="goRemote('/react/detail')">跳到 React 详情</button>
      <button @click="goRemote('/react')">回 React 概览</button>
    </div>

    <div class="embedded-actions">
      <span>弹窗层级：</span>
      <Button type="primary" @click="vueModalOpen = true">打开 Ant Design Vue 弹窗</Button>
      <Button @click="openBoth">同时打开两边弹窗</Button>
    </div>

    <div class="embedded-actions">
      <span>事件总线：</span>
      <button @click="bumpBus">两边数字同时 +1</button>
      <span class="embedded-badge">共享数字：{{ busCount }}</span>
    </div>

    <RemoteApp app-name="reactPc" :app-props="appProps" @loaded="onLoaded" @error="onRemoteError" />

    <Modal v-model:open="vueModalOpen" title="Vue 宿主的弹窗" ok-text="知道了" cancel-text="关闭">
      <p>这是宿主 Ant Design Vue 的 Modal，默认挂在 body 上，z-index 层级低于子应用。</p>
      <p>子应用弹窗的 zIndexPopupBase 配成了 2000，两边同时打开时在上面。</p>
    </Modal>

    <transition name="fade">
      <div v-if="toast" class="toast">{{ toast }}</div>
    </transition>
  </section>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Button, Modal } from 'ant-design-vue'
import RemoteApp from '../components/RemoteApp.vue'
import { emit, on } from '../utils/eventBus'

const route = useRoute()
const router = useRouter()

const toast = ref('')
const loaded = ref(false)
// 子应用挂载后交出来的 navigate，宿主用来主动切它的页面
const remoteNav = ref(null)
let toastTimer = null

const vueModalOpen = ref(false)

// 事件总线：跨应用共享的数字。订阅在卸载时必须取消，否则切路由后还存在重复监听
const busCount = ref(0)
let offCounter = null

function bumpBus() {
  emit('counter-changed', { value: busCount.value + 1, source: 'vue' })
}

// 宿主也监听 window 的 resize 和定时器，用来对比两套应用互不影响
const width = ref(window.innerWidth)
const tick = ref(0)
let tickTimer = null

function handleResize() {
  width.value = window.innerWidth
}

onMounted(() => {
  window.addEventListener('resize', handleResize)
  tickTimer = setInterval(() => {
    tick.value += 1
  }, 1000)

  // 子应用点按钮时，宿主通过同一条事件总线收到并同步 UI
  offCounter = on('counter-changed', ({ value }) => {
    busCount.value = value
  })
})

// 同时打开两边弹窗：宿主自己的 modal + 用自定义事件通知 React 子应用
function openBoth() {
  vueModalOpen.value = true
  window.dispatchEvent(new CustomEvent('demo:react-modal'))
}

const appProps = {
  user: '张三',
  theme: 'light',
  // URL 驱动：子应用用 BrowserRouter + basename，地址栏由两边共同维护
  basePath: '/react',
  // 子应用挂载后把 navigate 交出来，宿主才能主动切它的页面
  onReady: (api) => {
    remoteNav.value = api.navigate
  },
  // 子应用需要提示时回调宿主，由宿主统一弹提示
  onToast: (message) => {
    toast.value = message
    clearTimeout(toastTimer)
    toastTimer = setTimeout(() => {
      toast.value = ''
    }, 2400)
  },
  // 子应用不直接操作 Vue Router，跳转交给宿主执行
  onNavigate: (path) => router.push(path)
}

// 宿主控制子应用路由：先让 Vue Router 改地址，再通知 React 同步内部状态
function goRemote(path) {
  router.push(path)
  remoteNav.value?.(path.replace('/react', '') || '/', { replace: true })
}

function onLoaded(name) {
  loaded.value = true
  console.log(`[home-pc] 子应用已挂载：${name}`)
}

function onRemoteError(err) {
  console.error('[home-pc] 子应用加载失败', err)
}

onBeforeUnmount(() => {
  clearTimeout(toastTimer)
  clearInterval(tickTimer)
  window.removeEventListener('resize', handleResize)
  offCounter?.()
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

.embedded-badge {
  background: #eef7f2;
  color: #2f9e6b;
  border-radius: 999px;
  padding: 3px 10px;
  font-size: 12px;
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
