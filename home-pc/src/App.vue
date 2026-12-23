<template>
  <div class="layout">
    <header class="layout-header">
      <div class="layout-brand">
        <span class="layout-logo">V</span>
        <div>
          <strong>home-pc 主应用</strong>
          <p>Vue 3 + Vue Router + webpack5</p>
        </div>
      </div>
      <nav class="layout-nav">
        <RouterLink to="/">首页</RouterLink>
        <RouterLink to="/react">React 子应用</RouterLink>
        <RouterLink to="/vue">Vue 子应用</RouterLink>
        <RouterLink to="/vue-vite">Vue Vite 子应用</RouterLink>
      </nav>
    </header>

    <main class="layout-main">
      <RouterView />
    </main>
  </div>
</template>

<script setup>
import { RouterLink, RouterView } from 'vue-router'
</script>

<style scoped>
.layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.layout-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  padding: 14px 28px;
  background: #ffffff;
  border-bottom: 1px solid #e5e8ef;
}

.layout-brand {
  display: flex;
  align-items: center;
  gap: 12px;
}

.layout-logo {
  width: 34px;
  height: 34px;
  border-radius: 9px;
  background: #42b883;
  color: #fff;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}

.layout-brand strong {
  font-size: 15px;
}

.layout-brand p {
  margin: 2px 0 0;
  font-size: 12px;
  color: #8a919f;
}

.layout-nav {
  display: flex;
  gap: 6px;
}

.layout-nav a {
  padding: 7px 16px;
  border-radius: 8px;
  color: #4a505c;
  text-decoration: none;
  font-size: 14px;
}

.layout-nav a.router-link-active {
  background: #eafaf3;
  color: #2f9e6b;
  font-weight: 600;
}

.layout-main {
  flex: 1;
  padding: 24px 28px 48px;
}
</style>
