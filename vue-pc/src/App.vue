<template>
  <div class="vue-pc-root">
    <header class="vue-pc-header">
      <div>
        <h3>Vue 子应用</h3>
        <p class="vue-pc-sub">独立打包 / 独立发布 / 被 home-pc 通过 remoteEntry.js 嵌入</p>
      </div>
      <span class="vue-pc-user">当前用户：{{ user }}</span>
    </header>

    <div class="vue-pc-body">
      <nav class="vue-pc-nav">
        <RouterLink to="/">概览</RouterLink>
        <RouterLink to="/detail">详情</RouterLink>
        <span class="vue-pc-path">path: {{ route.path }}</span>
      </nav>

      <div class="vue-pc-content">
        <RouterView />
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRoute } from 'vue-router'

defineProps({
  user: { type: String, default: '访客' }
})

const route = useRoute()
</script>
