import { fileURLToPath, URL } from 'node:url'
import path from 'node:path'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import Components from 'unplugin-vue-components/vite'
import { AntDesignVueResolver } from 'unplugin-vue-components/resolvers'
import viteCompression from 'vite-plugin-compression'
import federation from '@originjs/vite-plugin-federation'

// 远程子应用对外地址：本地是 preview 端口，生产换成 CDN 地址
const REMOTE_ORIGIN = process.env.VUE_VITE_REMOTE_ORIGIN || 'http://localhost:3003'
// 全局注入 Less 变量与 mixin，页面里直接写 .card-surface() 即可
const LESS_VARIABLES = path
  .resolve(fileURLToPath(new URL('./src/styles/variables.less', import.meta.url)))
  .split(path.sep)
  .join('/')

export default defineConfig({
  // 用绝对地址，宿主从 3000 端口加载时 chunk、样式、图片、PDF 才不会拼到宿主域名下
  base: `${REMOTE_ORIGIN}/`,
  plugins: [
    vue(),
    // ant-design-vue 按需引入，模板里写 <a-card> 即可，不用全局 app.use(Antd)
    Components({
      dts: false,
      resolvers: [AntDesignVueResolver({ importStyle: false })]
    }),
    federation({
      name: 'vueVite',
      filename: 'remoteEntry.js',
      // 契约与 react-pc / vue-pc 一致：导出 mount / unmount
      exposes: {
        './App': './src/bootstrap.js'
      },
      // 不共享依赖，各自打包，避免和宿主的 Vue 版本互相牵制
      shared: []
    }),
    // 压缩：gzip 与 brotli 各产一份，.gz / .br 与源文件同时保留，交给 nginx 按 Accept-Encoding 选择
    viteCompression({ threshold: 10240, algorithm: 'gzip', ext: '.gz' }),
    viteCompression({ threshold: 10240, algorithm: 'brotliCompress', ext: '.br' })
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  css: {
    preprocessorOptions: {
      less: {
        javascriptEnabled: true,
        additionalData: `@import "${LESS_VARIABLES}";`
      }
    }
  },
  server: {
    port: 3003,
    strictPort: true,
    // 宿主从 3000 端口拉 remoteEntry 与 chunk，必须允许跨域
    cors: true
  },
  preview: {
    port: 3003,
    strictPort: true,
    cors: true
  },
  build: {
    target: 'esnext',
    cssCodeSplit: true,
    manifest: true,
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        // 哈希命名，配合 nginx 长缓存
        entryFileNames: 'assets/[name]-[hash].js',
        chunkFileNames: 'assets/[name]-[hash].js',
        // CSS 放根目录：联邦插件注入样式时按「base + 文件名」拼地址，
        // 若 CSS 落在 assets/ 下会拼成 /index-xxx.css 导致 404（浏览器报 ERR_BLOCKED_BY_ORB）
        assetFileNames: (assetInfo) => {
          const name = assetInfo.names?.[0] || assetInfo.name || ''
          return name.endsWith('.css') ? '[name]-[hash][extname]' : 'assets/[name]-[hash][extname]'
        },
        // 手动分包：把大且稳定的库按类目拆开，业务改动不会刷新它们的 hash
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined
          if (id.includes('echarts') || id.includes('zrender')) return 'vendor-echarts'
          if (id.includes('pdfjs-dist')) return 'vendor-pdf'
          if (id.includes('@kangc') || id.includes('markdown-it') || id.includes('prismjs')) {
            return 'vendor-markdown'
          }
          if (id.includes('lottie-web')) return 'vendor-lottie'
          if (id.includes('lodash')) return 'vendor-lodash'
          if (id.includes('ant-design-vue') || id.includes('@ant-design')) return 'vendor-antd'
          if (id.includes('axios')) return 'vendor-axios'
          if (id.includes('/vue/') || id.includes('vue-router') || id.includes('@vue')) {
            return 'vendor-vue'
          }
          return 'vendor'
        }
      }
    }
  }
})
