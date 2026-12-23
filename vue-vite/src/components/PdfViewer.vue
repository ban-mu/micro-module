<template>
  <div class="pdf-viewer">
    <div class="pdf-toolbar">
      <a-button size="small" :disabled="loading || page <= 1" @click="renderPage(page - 1)">上一页</a-button>
      <span class="pdf-page">{{ page }} / {{ totalPages || 1 }}</span>
      <a-button size="small" :disabled="loading || page >= totalPages" @click="renderPage(page + 1)">下一页</a-button>
      <span class="pdf-hint">pdfjs-dist 渲染</span>
    </div>

    <div class="pdf-canvas-wrap">
      <a-spin v-if="loading" tip="PDF 解析中…" />
      <p v-else-if="error" class="pdf-error">{{ error }}</p>
      <canvas v-show="!loading && !error" ref="canvas" class="pdf-canvas"></canvas>
    </div>
  </div>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import * as pdfjsLib from 'pdfjs-dist'
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

// worker 交给 Vite 处理成独立资源，主线程只负责渲染
pdfjsLib.GlobalWorkerOptions.workerSrc = workerUrl

const props = defineProps({
  src: { type: String, required: true }
})

const canvas = ref(null)
const page = ref(1)
const totalPages = ref(0)
const loading = ref(true)
const error = ref('')
let doc = null

async function renderPage(num) {
  if (!doc || num < 1 || num > totalPages.value) return
  loading.value = true
  try {
    const pdfPage = await doc.getPage(num)
    const viewport = pdfPage.getViewport({ scale: 1.3 })
    const el = canvas.value
    // 高分屏下按 devicePixelRatio 放大画布，避免文字发虚
    const ratio = window.devicePixelRatio || 1
    el.width = viewport.width * ratio
    el.height = viewport.height * ratio
    el.style.width = `${viewport.width}px`
    el.style.height = `${viewport.height}px`
    await pdfPage.render({
      canvasContext: el.getContext('2d'),
      viewport,
      transform: ratio !== 1 ? [ratio, 0, 0, ratio, 0, 0] : undefined
    }).promise
    page.value = num
  } catch (err) {
    error.value = err?.message || 'PDF 渲染失败'
  } finally {
    loading.value = false
  }
}

async function load() {
  loading.value = true
  error.value = ''
  try {
    doc = await pdfjsLib.getDocument({ url: props.src }).promise
    totalPages.value = doc.numPages
    await renderPage(1)
  } catch (err) {
    error.value = err?.message || 'PDF 加载失败'
    loading.value = false
  }
}

onMounted(load)

watch(() => props.src, load)

onBeforeUnmount(() => {
  doc?.destroy()
  doc = null
})
</script>

<style lang="less" scoped>
.pdf-viewer {
  .surface();
  padding: 12px;
}

.pdf-toolbar {
  display: flex;
  align-items: center;
  gap: 10px;
  padding-bottom: 10px;
  border-bottom: 1px solid @border;
  margin-bottom: 12px;
}

.pdf-page {
  font-size: 13px;
  color: @text-sub;
}

.pdf-hint {
  margin-left: auto;
  .text-muted();
}

.pdf-canvas-wrap {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 360px;
  max-height: 520px;
  overflow: auto;
  background: @bg;
  border-radius: 8px;
  padding: 12px;
}

.pdf-canvas {
  background: #fff;
  box-shadow: @shadow;
}

.pdf-error {
  color: #c0392b;
  font-size: 13px;
}
</style>
