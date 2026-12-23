<template>
  <div class="fund-page">
    <div class="page-card">
      <div class="fund-toolbar">
        <a-radio-group v-model:value="activeType" button-style="solid">
          <a-radio-button v-for="type in types" :key="type" :value="type">{{ type }}</a-radio-button>
        </a-radio-group>

        <div class="fund-summary">
          <span>共 <strong>{{ list.length }}</strong> 只</span>
          <span>合计规模 <strong>{{ totalScale }}</strong> 亿</span>
          <span>近一月平均 <strong :class="avgChange >= 0 ? 'up' : 'down'">{{ avgChange }}%</strong></span>
        </div>
      </div>

      <a-spin :spinning="loading">
        <a-table
          :columns="columns"
          :data-source="list"
          row-key="code"
          :pagination="false"
          size="middle"
        >
          <template #bodyCell="{ column, record }">
            <template v-if="column.key === 'name'">
              <div class="fund-name">
                <strong>{{ record.name }}</strong>
                <span>{{ record.code }}</span>
              </div>
            </template>
            <template v-else-if="column.key === 'risk'">
              <a-tag :color="riskColor[record.risk]">{{ record.risk }}</a-tag>
            </template>
            <template v-else-if="column.key === 'dayChange'">
              <span :class="record.dayChange >= 0 ? 'up' : 'down'">
                {{ record.dayChange >= 0 ? '+' : '' }}{{ record.dayChange }}%
              </span>
            </template>
            <template v-else-if="column.key === 'monthChange'">
              <span :class="record.monthChange >= 0 ? 'up' : 'down'">
                {{ record.monthChange >= 0 ? '+' : '' }}{{ record.monthChange }}%
              </span>
            </template>
            <template v-else-if="column.key === 'scale'">{{ record.scale }} 亿</template>
          </template>
        </a-table>
      </a-spin>
    </div>

    <div class="page-card chart-card">
      <div class="card-head">
        <h3>近一月涨幅 Top 5</h3>
        <span class="card-sub">由 echarts 按需注册的 BarChart 渲染</span>
      </div>
      <AppChart :option="barOption" height="300px" />
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { orderBy, sumBy } from 'lodash-es'
import AppChart from '@/components/AppChart.vue'
import { fetchFunds } from '@/api/finance'

const types = ['全部', '股票型', '债券型', '混合型', '指数型', '货币型']
const riskColor = { R1: 'green', R2: 'cyan', R3: 'blue', R4: 'orange', R5: 'red' }

const columns = [
  { title: '基金名称', key: 'name', dataIndex: 'name', width: 220 },
  { title: '类型', dataIndex: 'type', key: 'type', width: 100 },
  { title: '风险', key: 'risk', width: 90 },
  { title: '单位净值', dataIndex: 'nav', key: 'nav', width: 110 },
  { title: '日涨跌', key: 'dayChange', width: 100 },
  { title: '近一月', key: 'monthChange', width: 100 },
  { title: '规模', key: 'scale', width: 110 },
  { title: '基金经理', dataIndex: 'manager', key: 'manager', width: 110 }
]

const loading = ref(true)
const activeType = ref('全部')
const allFunds = ref([])

const list = computed(() => {
  const source = activeType.value === '全部' ? allFunds.value : allFunds.value.filter((item) => item.type === activeType.value)
  // lodash 排序，跌得多的排后面
  return orderBy(source, ['monthChange'], ['desc'])
})

const totalScale = computed(() => sumBy(list.value, 'scale').toFixed(1))
const avgChange = computed(() => {
  if (!list.value.length) return 0
  const total = sumBy(list.value, 'monthChange')
  return Number((total / list.value.length).toFixed(2))
})

const barOption = computed(() => {
  const top = orderBy(allFunds.value, ['monthChange'], ['desc']).slice(0, 5)
  return {
    grid: { top: 20, left: 16, right: 16, bottom: 8, containLabel: true },
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    xAxis: {
      type: 'category',
      data: top.map((item) => item.name),
      axisLabel: { color: '#8a919f', interval: 0, width: 90, overflow: 'truncate' },
      axisLine: { lineStyle: { color: '#dfe3ec' } }
    },
    yAxis: {
      type: 'value',
      name: '%',
      splitLine: { lineStyle: { color: '#f0f2f7' } },
      axisLabel: { color: '#8a919f' }
    },
    series: [
      {
        type: 'bar',
        barWidth: 28,
        data: top.map((item) => ({
          value: item.monthChange,
          itemStyle: { color: item.monthChange >= 0 ? '#2f9e6b' : '#e05c5c', borderRadius: [4, 4, 0, 0] }
        }))
      }
    ]
  }
})

onMounted(async () => {
  try {
    allFunds.value = await fetchFunds()
  } finally {
    loading.value = false
  }
})
</script>

<style lang="less" scoped>
.fund-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.fund-toolbar {
  .flex-between();
  flex-wrap: wrap;
  margin-bottom: 16px;

  :deep(.ant-radio-group) {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
}

.fund-summary {
  display: flex;
  gap: 18px;
  font-size: 13px;
  color: @text-sub;

  strong {
    color: @text;
  }
}

.fund-name {
  display: flex;
  flex-direction: column;

  span {
    .text-muted();
  }
}

.up {
  color: #d4380d;
}

.down {
  color: @brand;
}

.chart-card {
  .card-head {
    .flex-between();

    h3 {
      margin: 0;
      font-size: 15px;
    }
  }
}

.card-sub {
  .text-muted();
}
</style>
