<template>
  <section class="vue-pc-card">
    <p>这是 Vue 子应用的详情页。嵌入后地址栏会同步成 /vue/detail，刷新或分享链接后仍停在这里。</p>

    <div class="vue-pc-actions">
      <RouterLink class="vue-pc-link" to="/">返回概览</RouterLink>
      <button @click="host.onNavigate?.('/')">回到宿主首页</button>
    </div>
  </section>
</template>

<script setup>
import { inject } from 'vue'

const host = inject('hostProps', {})
</script>
