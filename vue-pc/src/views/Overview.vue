<template>
  <section class="vue-pc-card">
    <p>当前用户：{{ host.user || '访客' }}。这里是 Vue 子应用的概览页，运行在独立打包的 Vue 实例里。</p>
    <p class="vue-pc-metrics">宿主传入的主题：{{ host.theme || '未传' }}</p>

    <div class="vue-pc-actions">
      <button @click="host.onToast?.('来自 Vue 子应用的提示')">调用宿主的 toast</button>
      <RouterLink class="vue-pc-link" to="/detail">进入详情页</RouterLink>
    </div>
  </section>
</template>

<script setup>
import { inject } from 'vue'

// 宿主通过 provide 下发的数据和回调
const host = inject('hostProps', {})
</script>
