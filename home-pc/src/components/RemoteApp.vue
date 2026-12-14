<template>
  <div class="remote-app">
    <div v-if="state === 'loading'" class="remote-tip">正在加载 {{ entry?.title || appName }}…</div>

    <div v-else-if="state === 'error'" class="remote-tip remote-tip--error">
      <p>子应用加载失败：{{ error }}</p>
      <p class="remote-tip-hint">确认对应子应用的 dev server 已启动（端口见 src/remotes/index.js），然后重试。</p>
      <button @click="load">重试</button>
    </div>

    <div ref="container" class="remote-container" :class="{ 'remote-container--hidden': state !== 'ready' }"></div>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'
import { remoteApps } from '../remotes'

const props = defineProps({
  appName: { type: String, required: true },
  // 传给子应用的数据和回调，是宿主与子应用之间唯一的耦合点
  appProps: { type: Object, default: () => ({}) }
})

const emit = defineEmits(['loaded', 'error'])

const container = ref(null)
const state = ref('loading')
const error = ref('')

const moduleRef = shallowRef(null)
const rootRef = shallowRef(null)
let disposed = false

const entry = computed(() => remoteApps[props.appName])

async function load() {
  const target = remoteApps[props.appName]
  if (!target) {
    state.value = 'error'
    error.value = `未注册的子应用：${props.appName}`
    return
  }

  state.value = 'loading'
  error.value = ''

  try {
    const mod = await target.load()
    // 等待模块期间用户可能已经切走
    if (disposed) return

    moduleRef.value = mod
    rootRef.value = mod.mount(container.value, props.appProps)
    state.value = 'ready'
    emit('loaded', props.appName)
  } catch (err) {
    if (disposed) return
    state.value = 'error'
    error.value = err?.message || String(err)
    emit('error', err)
  }
}

function destroy() {
  const mod = moduleRef.value
  if (rootRef.value && mod?.unmount) {
    mod.unmount(rootRef.value)
  }
  // 子应用自己注入的样式、定时器、事件监听都应该在 unmount 里清掉
  rootRef.value = null
  moduleRef.value = null
}

onMounted(load)

onBeforeUnmount(() => {
  disposed = true
  destroy()
})
</script>

<style scoped>
.remote-container--hidden {
  display: none;
}

.remote-tip {
  padding: 32px;
  text-align: center;
  color: #5c6370;
  background: #fff;
  border: 1px dashed #dfe3ec;
  border-radius: 10px;
}

.remote-tip--error {
  color: #c0392b;
  border-color: #f0c7c1;
}

.remote-tip-hint {
  font-size: 13px;
  color: #8a919f;
}

.remote-tip button {
  margin-top: 8px;
  border: 1px solid #d7dbe5;
  background: #fff;
  border-radius: 6px;
  padding: 6px 16px;
  cursor: pointer;
}
</style>
