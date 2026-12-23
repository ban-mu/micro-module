<template>
  <a-spin :spinning="loading">
    <div class="home-page">
      <a-row :gutter="[16, 16]">
        <a-col v-for="stat in stats" :key="stat.label" :span="6">
          <a-card class="stat-card" :bordered="false">
            <a-statistic
              :title="stat.label"
              :value="stat.value"
              :precision="stat.precision"
              :prefix="stat.prefix"
              :suffix="stat.suffix"
            />
            <p class="stat-hint">{{ stat.hint }}</p>
          </a-card>
        </a-col>
      </a-row>

      <a-row :gutter="[16, 16]" class="home-row">
        <a-col :span="16">
          <div class="page-card">
            <div class="card-head">
              <h3>近 12 周资产走势</h3>
              <a-tag color="green">年化 {{ data.annualReturn ?? '--' }}%</a-tag>
            </div>
            <AppChart :option="trendOption" height="300px" />
          </div>
        </a-col>
        <a-col :span="8">
          <div class="page-card">
            <div class="card-head">
              <h3>持仓分布</h3>
              <span class="card-sub">按基金类型</span>
            </div>
            <AppChart :option="pieOption" height="300px" />
          </div>
        </a-col>
      </a-row>

      <a-row :gutter="[16, 16]" class="home-row">
        <a-col :span="8">
          <div class="page-card quick-card">
            <LottiePlayer :animation="pulse" />
            <h3>今日已为你盯盘</h3>
            <p>组合波动低于阈值，暂不需要调仓。</p>
            <a-button type="primary" @click="go('/fund')">查看基金列表</a-button>
          </div>
        </a-col>
        <a-col :span="16">
          <div class="page-card">
            <div class="card-head">
              <h3>快捷入口</h3>
              <span class="card-sub">懒加载路由，点击才拉对应 chunk</span>
            </div>
            <div class="quick-grid">
              <div v-for="item in quickLinks" :key="item.path" class="quick-item" @click="go(item.path)">
                <strong>{{ item.title }}</strong>
                <span>{{ item.desc }}</span>
              </div>
            </div>
          </div>
        </a-col>
      </a-row>
    </div>
  </a-spin>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import AppChart from '@/components/AppChart.vue'
import LottiePlayer from '@/components/LottiePlayer.vue'
import pulse from '@/assets/lottie/pulse.json'
import { fetchOverview } from '@/api/finance'

const router = useRouter()
const loading = ref(true)
const data = ref({})

const quickLinks = [
  { path: '/fund', title: '基金列表', desc: '8 只在售基金，按类型筛选' },
  { path: '/activity-list', title: '活动列表', desc: '5 个进行中的运营活动' },
  { path: '/activity-detail', title: '活动详情', desc: '规则 markdown + PDF 协议' },
  { path: '/chat', title: '智能问答', desc: 'markdown 渲染的对话页' }
]

const stats = computed(() => [
  {
    label: '总资产（元）',
    value: data.value.totalAsset ?? 0,
    precision: 2,
    prefix: '¥',
    hint: '较上周 +1.86%'
  },
  {
    label: '今日收益（元）',
    value: data.value.todayProfit ?? 0,
    precision: 2,
    prefix: '+',
    hint: '持仓 6 只基金'
  },
  {
    label: '年化收益率',
    value: data.value.annualReturn ?? 0,
    precision: 2,
    suffix: '%',
    hint: '近一年滚动'
  },
  {
    label: '持有基金',
    value: data.value.holdingFunds ?? 0,
    hint: '其中 2 只处于浮盈'
  }
])

const trendOption = computed(() => ({
  grid: { top: 24, left: 16, right: 16, bottom: 8, containLabel: true },
  tooltip: { trigger: 'axis' },
  xAxis: {
    type: 'category',
    boundaryGap: false,
    data: data.value.trend?.dates || [],
    axisLine: { lineStyle: { color: '#dfe3ec' } },
    axisLabel: { color: '#8a919f' }
  },
  yAxis: {
    type: 'value',
    scale: true,
    splitLine: { lineStyle: { color: '#f0f2f7' } },
    axisLabel: { color: '#8a919f', formatter: (value) => `${Math.round(value / 10000)}万` }
  },
  series: [
    {
      name: '总资产',
      type: 'line',
      smooth: true,
      showSymbol: false,
      data: data.value.trend?.values || [],
      lineStyle: { width: 2.5, color: '#2f9e6b' },
      areaStyle: {
        color: {
          type: 'linear',
          x: 0,
          y: 0,
          x2: 0,
          y2: 1,
          colorStops: [
            { offset: 0, color: 'rgba(47,158,107,0.28)' },
            { offset: 1, color: 'rgba(47,158,107,0.02)' }
          ]
        }
      }
    }
  ]
}))

const pieOption = computed(() => ({
  tooltip: { trigger: 'item', formatter: '{b}<br/>{c} 元（{d}%）' },
  legend: { bottom: 0, icon: 'circle', textStyle: { color: '#5c6370' } },
  series: [
    {
      type: 'pie',
      radius: ['48%', '68%'],
      center: ['50%', '44%'],
      avoidLabelOverlap: true,
      itemStyle: { borderColor: '#fff', borderWidth: 2 },
      label: { show: false },
      data: data.value.allocation || []
    }
  ],
  color: ['#2f9e6b', '#4c8dff', '#f2b544', '#8f7df0']
}))

function go(path) {
  router.push(path === '/activity-detail' ? { path, query: { id: 'act-1001' } } : path)
}

onMounted(async () => {
  try {
    data.value = await fetchOverview()
  } finally {
    loading.value = false
  }
})
</script>

<style lang="less" scoped>
.stat-card {
  .surface();
  height: 100%;
}

.stat-hint {
  margin: 6px 0 0;
  .text-muted();
}

.home-row {
  margin-top: 16px;
}

.card-head {
  .flex-between();
  margin-bottom: 8px;

  h3 {
    margin: 0;
    font-size: 15px;
  }
}

.card-sub {
  .text-muted();
}

.quick-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  gap: 6px;
  height: 100%;

  h3 {
    margin: 0;
    font-size: 15px;
  }

  p {
    margin: 0;
    color: @text-sub;
    font-size: 13px;
  }
}

.quick-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin-top: 12px;
}

.quick-item {
  padding: 16px;
  border: 1px solid @border;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.16s ease;
  display: flex;
  flex-direction: column;
  gap: 4px;

  strong {
    font-size: 14px;
  }

  span {
    .text-muted();
  }

  &:hover {
    border-color: @brand;
    background: @brand-soft;
  }
}
</style>
