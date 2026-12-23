<template>
  <div class="app-shell">
    <aside class="app-sider">
      <div class="app-brand">
        <span class="app-logo">V</span>
        <div class="app-brand-text">
          <strong>vue-vite</strong>
          <p>Vue 3 + Vite 5</p>
        </div>
      </div>

      <a-menu class="app-menu" mode="inline" :selected-keys="selectedKeys" @click="onMenuClick">
        <a-menu-item v-for="item in navItems" :key="item.path">{{ item.label }}</a-menu-item>
      </a-menu>

      <div class="app-sider-foot">
        <span>{{ embedded ? `嵌入 ${basePath}` : '独立运行' }}</span>
        <span>按需分包 · gzip/br</span>
      </div>
    </aside>

    <section class="app-main">
      <header class="app-header">
        <div class="app-title">
          <h1>{{ currentTitle }}</h1>
          <p>基金 / 活动 / 智能问答，数据统一走 axios + 本地 mock</p>
        </div>
        <div class="app-user">
          <a-tag color="green">{{ embedded ? '联邦子应用' : '独立应用' }}</a-tag>
          <a-avatar class="app-avatar">{{ user.slice(0, 1) }}</a-avatar>
          <span>{{ user }}</span>
        </div>
      </header>

      <main class="app-content">
        <RouterView v-slot="{ Component }">
          <transition name="page-fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </RouterView>
      </main>
    </section>
  </div>
</template>

<script setup>
import { computed, inject } from 'vue'
import { RouterView, useRoute, useRouter } from 'vue-router'

const props = defineProps({
  user: { type: String, default: '访客' }
})

const route = useRoute()
const router = useRouter()
const hostProps = inject('hostProps', {})

const basePath = hostProps.basePath || '/'
const embedded = basePath !== '/'

const navItems = [
  { path: '/home', label: '资产总览' },
  { path: '/fund', label: '基金列表' },
  { path: '/activity-list', label: '活动列表' },
  { path: '/activity-detail', label: '活动详情' },
  { path: '/chat', label: '智能问答' }
]

const selectedKeys = computed(() => {
  const hit = navItems.find((item) => route.path.startsWith(item.path))
  return hit ? [hit.path] : ['/home']
})

const currentTitle = computed(() => route.meta.title || 'vue-vite')

function onMenuClick({ key }) {
  router.push(key)
}
</script>

<style lang="less" scoped>
.app-shell {
  display: flex;
  min-height: 100vh;
  background: @bg;
}

.app-sider {
  width: 220px;
  flex: 0 0 220px;
  padding: 18px 12px;
  background: #fff;
  border-right: 1px solid @border;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.app-brand {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 8px;
}

.app-logo {
  width: 34px;
  height: 34px;
  border-radius: 9px;
  background: linear-gradient(135deg, @brand, #41c98a);
  color: #fff;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}

.app-brand-text strong {
  font-size: 15px;
}

.app-brand-text p {
  margin: 0;
  .text-muted();
}

.app-menu {
  border-inline-end: none !important;
  flex: 1;
}

.app-sider-foot {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 10px 12px;
  border-radius: 8px;
  background: @bg;
  .text-muted();
}

.app-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.app-header {
  .flex-between();
  padding: 18px 28px 14px;
  background: #fff;
  border-bottom: 1px solid @border;
}

.app-title h1 {
  margin: 0;
  font-size: 19px;
}

.app-title p {
  margin: 2px 0 0;
  .text-muted();
}

.app-user {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: @text-sub;
}

.app-avatar {
  background: @brand;
}

.app-content {
  flex: 1;
  padding: 20px 28px 36px;
  overflow: auto;
}
</style>
