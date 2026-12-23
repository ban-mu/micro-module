<template>
  <section class="home">
    <h2>Vue 主应用首页</h2>
    <p class="home-desc">
      这个页面是 home-pc 自己打包出来的。右侧导航里的 React、Vue、Vue Vite 页面都是独立应用，
      通过联邦模块在运行时加载后挂载进来，各自构建、各自发布，区别只在构建工具不同。
    </p>

    <div class="home-cards">
      <article class="home-card">
        <h3>home-pc</h3>
        <p>Vue 3 + Vue Router，负责整站布局、导航、登录态和公共样式。</p>
        <span class="home-tag home-tag--vue">宿主应用</span>
      </article>

      <article class="home-card">
        <h3>react-pc</h3>
        <p>React 18，独立仓库独立部署，暴露 mount/unmount 给宿主嵌入。</p>
        <RouterLink class="home-link" to="/react">打开嵌入页面 →</RouterLink>
        <span class="home-tag home-tag--react">远程子应用 · webpack</span>
      </article>

      <article class="home-card">
        <h3>vue-pc</h3>
        <p>Vue 3，同样是独立应用，暴露的挂载契约和 React 子应用完全一致。</p>
        <RouterLink class="home-link" to="/vue">打开嵌入页面 →</RouterLink>
        <span class="home-tag home-tag--vue">远程子应用 · webpack</span>
      </article>

      <article class="home-card">
        <h3>vue-vite</h3>
        <p>Vue 3 + Vite 5，独立构建独立部署，remoteEntry 是原生 ESM，宿主用 import() 拉取后挂载。</p>
        <RouterLink class="home-link" to="/vue-vite">打开嵌入页面 →</RouterLink>
        <span class="home-tag home-tag--vite">远程子应用 · Vite</span>
      </article>
    </div>

    <p class="home-hint">
      再接一个子应用：webpack 构建的在 <code>remotes</code> 里加一项，Vite 构建的用原生
      <code>import()</code> 拉 remoteEntry，然后到 <code>src/remotes/index.js</code> 注册即可。
    </p>
  </section>
</template>

<script setup>
import { RouterLink } from 'vue-router'
</script>

<style scoped>
.home-desc {
  max-width: 720px;
  color: #5c6370;
  line-height: 1.8;
}

.home-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
  margin-top: 24px;
}

.home-card {
  position: relative;
  background: #fff;
  border: 1px solid #e5e8ef;
  border-radius: 12px;
  padding: 18px 20px 44px;
}

.home-card h3 {
  margin: 0 0 8px;
  font-size: 16px;
}

.home-card p {
  margin: 0;
  font-size: 13px;
  line-height: 1.7;
  color: #5c6370;
}

.home-card code {
  background: #f4f5f8;
  border-radius: 4px;
  padding: 1px 5px;
  font-size: 12px;
}

.home-link {
  display: inline-block;
  margin-top: 10px;
  font-size: 13px;
  color: #2f9e6b;
  text-decoration: none;
}

.home-tag {
  position: absolute;
  left: 20px;
  bottom: 16px;
  font-size: 12px;
  color: #8a919f;
  background: #f4f5f8;
  border-radius: 999px;
  padding: 3px 10px;
}

.home-tag--vue {
  color: #2f9e6b;
  background: #eafaf3;
}

.home-tag--react {
  color: #6f42c1;
  background: #f4f0ff;
}

.home-tag--vite {
  color: #b25a00;
  background: #fff4e6;
}

.home-hint {
  margin-top: 18px;
  font-size: 12px;
  line-height: 1.8;
  color: #8a919f;
}

.home-hint code {
  background: #f4f5f8;
  border-radius: 4px;
  padding: 1px 5px;
}
</style>
