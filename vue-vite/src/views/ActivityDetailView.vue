<template>
  <div class="detail-page">
    <a-spin :spinning="loading">
      <div class="page-card detail-head">
        <div>
          <div class="detail-tags">
            <a-tag :color="statusColor[detail.status]">{{ detail.status }}</a-tag>
            <a-tag color="green">{{ detail.tag }}</a-tag>
            <span class="detail-id">activityId: {{ activityId }}</span>
          </div>
          <h2>{{ detail.title }}</h2>
          <p class="detail-summary">{{ detail.summary }}</p>
        </div>
        <div class="detail-actions">
          <a-button @click="goList">返回列表</a-button>
          <a-button type="primary" :disabled="detail.status === '已结束'">立即参与</a-button>
        </div>
      </div>

      <a-row :gutter="[16, 16]" class="detail-row">
        <a-col :span="16">
          <div class="page-card">
            <a-tabs v-model:active-key="activeTab">
              <a-tab-pane key="rules" tab="活动规则（Markdown）">
                <v-md-preview :text="detail.rules || ''" />
              </a-tab-pane>
              <a-tab-pane key="pdf" tab="活动协议（PDF）">
                <PdfViewer :src="pdfUrl" />
              </a-tab-pane>
            </a-tabs>
          </div>
        </a-col>

        <a-col :span="8">
          <div class="page-card">
            <div class="card-head">
              <h3>参与进度</h3>
              <span class="card-sub">{{ detail.joined?.toLocaleString() }} / {{ detail.target?.toLocaleString() }}</span>
            </div>
            <a-progress type="circle" :percent="detail.progress || 0" :width="140" stroke-color="#2f9e6b" />

            <a-descriptions :column="1" size="small" class="detail-desc">
              <a-descriptions-item label="活动时间">{{ detail.start }} ~ {{ detail.end }}</a-descriptions-item>
              <a-descriptions-item label="奖励">{{ detail.reward }}</a-descriptions-item>
              <a-descriptions-item label="已参与">{{ detail.joinCount?.toLocaleString() }} 人</a-descriptions-item>
            </a-descriptions>

            <a-timeline class="detail-timeline">
              <a-timeline-item v-for="step in detail.steps || []" :key="step.title" :color="step.done ? 'green' : 'gray'">
                <strong>{{ step.title }}</strong>
                <p>{{ step.time }}</p>
              </a-timeline-item>
            </a-timeline>
          </div>
        </a-col>
      </a-row>
    </a-spin>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import PdfViewer from '@/components/PdfViewer.vue'
import pdfUrl from '@/assets/activity-rules.pdf?url'
import { fetchActivity } from '@/api/finance'

const route = useRoute()
const router = useRouter()
const statusColor = { 进行中: 'green', 未开始: 'blue', 已结束: 'default' }

const loading = ref(true)
const activeTab = ref('rules')
const detail = ref({})
const activityId = computed(() => route.query.id || 'act-1001')

async function load() {
  loading.value = true
  try {
    detail.value = await fetchActivity(activityId.value)
  } finally {
    loading.value = false
  }
}

function goList() {
  router.push('/activity-list')
}

// 地址栏传参走 query，切换 id 时页面原地刷新数据，不整页跳转
watch(activityId, load)

onMounted(load)
</script>

<style lang="less" scoped>
.detail-head {
  .flex-between();
  align-items: flex-start;
  margin-bottom: 16px;

  h2 {
    margin: 8px 0 4px;
    font-size: 20px;
  }
}

.detail-tags {
  display: flex;
  align-items: center;
  gap: 6px;
}

.detail-id {
  .text-muted();
  font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
}

.detail-summary {
  margin: 0;
  color: @text-sub;
  font-size: 13px;
}

.detail-actions {
  display: flex;
  gap: 8px;
}

.detail-row {
  margin-top: 0;
}

.card-head {
  .flex-between();
  margin-bottom: 12px;

  h3 {
    margin: 0;
    font-size: 15px;
  }
}

.card-sub {
  .text-muted();
}

.detail-desc {
  margin-top: 18px;
}

.detail-timeline {
  margin-top: 8px;

  p {
    margin: 2px 0 0;
    .text-muted();
  }
}

:deep(.v-md-editor-preview) {
  padding: 0;
}
</style>
