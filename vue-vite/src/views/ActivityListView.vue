<template>
  <div class="activity-page">
    <div class="page-card">
      <div class="activity-toolbar">
        <a-input-search
          v-model:value="keyword"
          placeholder="搜索活动名称或简介"
          allow-clear
          style="max-width: 320px"
        />
        <a-select v-model:value="status" style="width: 140px">
          <a-select-option v-for="item in statusOptions" :key="item" :value="item">{{ item }}</a-select-option>
        </a-select>
        <span class="toolbar-hint">输入框做了 300ms 防抖（lodash debounce）</span>
      </div>

      <a-spin :spinning="loading">
        <a-empty v-if="!loading && !list.length" description="没有符合条件的活动" />
        <a-row v-else :gutter="[16, 16]">
          <a-col v-for="item in list" :key="item.id" :span="8">
            <a-card class="activity-card" hoverable :bordered="false" @click="openDetail(item.id)">
              <div class="activity-head">
                <a-tag :color="statusColor[item.status]">{{ item.status }}</a-tag>
                <a-tag color="green">{{ item.tag }}</a-tag>
              </div>
              <h3>{{ item.title }}</h3>
              <p class="activity-summary">{{ item.summary }}</p>
              <div class="activity-meta">
                <span>{{ item.start }} ~ {{ item.end }}</span>
                <span class="activity-reward">{{ item.reward }}</span>
              </div>
              <div class="activity-foot">
                <span>{{ item.joinCount.toLocaleString() }} 人已参与</span>
                <a>查看详情 →</a>
              </div>
            </a-card>
          </a-col>
        </a-row>
      </a-spin>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { debounce } from 'lodash-es'
import { fetchActivities } from '@/api/finance'

const router = useRouter()
const statusOptions = ['全部', '进行中', '未开始', '已结束']
const statusColor = { 进行中: 'green', 未开始: 'blue', 已结束: 'default' }

const keyword = ref('')
const status = ref('全部')
const loading = ref(false)
const list = ref([])

// 关键词变化频繁，防抖后再请求；status 变化同样走这个函数
const load = debounce(async () => {
  loading.value = true
  try {
    list.value = await fetchActivities({ keyword: keyword.value, status: status.value })
  } finally {
    loading.value = false
  }
}, 300)

watch([keyword, status], load)

function openDetail(id) {
  router.push({ name: 'activityDetail', query: { id } })
}

onMounted(() => {
  load()
  load.flush()
})
</script>

<style lang="less" scoped>
.activity-toolbar {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}

.toolbar-hint {
  .text-muted();
  margin-left: auto;
}

.activity-card {
  .surface();
  height: 100%;
  cursor: pointer;
  transition: transform 0.16s ease, box-shadow 0.16s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: @shadow;
  }

  h3 {
    margin: 10px 0 6px;
    font-size: 15px;
  }
}

.activity-head {
  display: flex;
  gap: 6px;
}

.activity-summary {
  margin: 0;
  color: @text-sub;
  font-size: 13px;
  min-height: 42px;
}

.activity-meta {
  display: flex;
  justify-content: space-between;
  margin-top: 12px;
  .text-muted();
}

.activity-reward {
  color: #d48806;
  font-weight: 600;
}

.activity-foot {
  .flex-between();
  margin-top: 12px;
  padding-top: 10px;
  border-top: 1px dashed @border;
  font-size: 12px;
  color: @muted;
}
</style>
