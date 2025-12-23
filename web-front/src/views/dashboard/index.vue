<template>
  <div class="dashboard-container">
    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stat-cards">
      <el-col :xs="24" :sm="12" :lg="6">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-content">
            <div class="stat-info">
              <p class="stat-title">货物种类</p>
              <p class="stat-value">{{ statistics.goodsCount || 0 }}</p>
              <p class="stat-sub">共 {{ statistics.goodsCount || 0 }} 种货物</p>
            </div>
            <div class="stat-icon" style="background-color: #409EFF;">
              <el-icon><Box /></el-icon>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="24" :sm="12" :lg="6">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-content">
            <div class="stat-info">
              <p class="stat-title">库存总量</p>
              <p class="stat-value">{{ formatNumber(statistics.totalInventory) }}</p>
              <p class="stat-sub">{{ statistics.warehouseCount || 0 }} 个仓库</p>
            </div>
            <div class="stat-icon" style="background-color: #67C23A;">
              <el-icon><Files /></el-icon>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="24" :sm="12" :lg="6">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-content">
            <div class="stat-info">
              <p class="stat-title">入库金额</p>
              <p class="stat-value">{{ formatMoney(statistics.todayInbound) }}</p>
              <p class="stat-sub">今日 {{ statistics.todayInboundCount || 0 }} 单</p>
            </div>
            <div class="stat-icon" style="background-color: #E6A23C;">
              <el-icon><Download /></el-icon>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="24" :sm="12" :lg="6">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-content">
            <div class="stat-info">
              <p class="stat-title">出库金额</p>
              <p class="stat-value">{{ formatMoney(statistics.todayOutbound) }}</p>
              <p class="stat-sub">今日 {{ statistics.todayOutboundCount || 0 }} 单</p>
            </div>
            <div class="stat-icon" style="background-color: #F56C6C;">
              <el-icon><Upload /></el-icon>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 第二行统计 -->
    <el-row :gutter="20" class="stat-cards">
      <el-col :xs="24" :sm="12" :lg="6">
        <el-card class="stat-card mini" shadow="hover">
          <div class="mini-stat">
            <el-icon class="mini-icon" style="color: #409EFF;"><House /></el-icon>
            <div class="mini-info">
              <p class="mini-value">{{ statistics.warehouseCount || 0 }}</p>
              <p class="mini-title">仓库数量</p>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="24" :sm="12" :lg="6">
        <el-card class="stat-card mini" shadow="hover">
          <div class="mini-stat">
            <el-icon class="mini-icon" style="color: #67C23A;"><Van /></el-icon>
            <div class="mini-info">
              <p class="mini-value">{{ statistics.supplierCount || 0 }}</p>
              <p class="mini-title">供应商数量</p>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="24" :sm="12" :lg="6">
        <el-card class="stat-card mini" shadow="hover">
          <div class="mini-stat">
            <el-icon class="mini-icon" style="color: #E6A23C;"><User /></el-icon>
            <div class="mini-info">
              <p class="mini-value">{{ statistics.customerCount || 0 }}</p>
              <p class="mini-title">客户数量</p>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="24" :sm="12" :lg="6">
        <el-card class="stat-card mini warning" shadow="hover" @click="goWarning">
          <div class="mini-stat">
            <el-icon class="mini-icon" style="color: #F56C6C;"><Warning /></el-icon>
            <div class="mini-info">
              <p class="mini-value">{{ statistics.warningCount || 0 }}</p>
              <p class="mini-title">库存预警</p>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 图表区域 -->
    <el-row :gutter="20" class="chart-row">
      <el-col :xs="24" :lg="16">
        <el-card class="chart-card" shadow="hover">
          <template #header>
            <div class="card-header">
              <span>出入库趋势</span>
              <el-radio-group v-model="trendType" size="small">
                <el-radio-button label="week">本周</el-radio-button>
                <el-radio-button label="month">本月</el-radio-button>
                <el-radio-button label="year">本年</el-radio-button>
              </el-radio-group>
            </div>
          </template>
          <div ref="trendChartRef" class="chart-container" v-loading="chartLoading"></div>
        </el-card>
      </el-col>
      <el-col :xs="24" :lg="8">
        <el-card class="chart-card" shadow="hover">
          <template #header>
            <div class="card-header">
              <span>库存分布</span>
            </div>
          </template>
          <div ref="pieChartRef" class="chart-container" v-loading="pieLoading"></div>
          <el-empty v-if="!pieLoading && categoryData.length === 0" description="暂无分类数据" :image-size="80" />
        </el-card>
      </el-col>
    </el-row>

    <!-- 数据列表区域 -->
    <el-row :gutter="20" class="data-row records-row">
      <el-col :xs="24" :lg="12">
        <el-card class="data-card records-card" shadow="hover">
          <template #header>
            <div class="card-header">
              <span>最近入库记录</span>
              <el-button type="primary" link @click="goInboundList">查看更多</el-button>
            </div>
          </template>
          <el-table :data="recentInbound" stripe size="small" v-loading="loading" class="records-table">
            <el-table-column prop="orderNo" label="单号" min-width="150" />
            <el-table-column prop="totalQty" label="数量" min-width="80" align="center" />
            <el-table-column prop="totalAmount" label="金额" min-width="100" align="right">
              <template #default="{ row }">
                ¥{{ parseFloat(row.totalAmount || 0).toFixed(2) }}
              </template>
            </el-table-column>
            <el-table-column prop="createTime" label="时间" min-width="160">
              <template #default="{ row }">
                {{ formatTime(row.createTime) }}
              </template>
            </el-table-column>
          </el-table>
          <el-empty v-if="!loading && recentInbound.length === 0" description="暂无入库记录" :image-size="60" />
        </el-card>
      </el-col>
      <el-col :xs="24" :lg="12">
        <el-card class="data-card records-card" shadow="hover">
          <template #header>
            <div class="card-header">
              <span>最近出库记录</span>
              <el-button type="primary" link @click="goOutboundList">查看更多</el-button>
            </div>
          </template>
          <el-table :data="recentOutbound" stripe size="small" v-loading="loading" class="records-table">
            <el-table-column prop="orderNo" label="单号" min-width="150" />
            <el-table-column prop="totalQty" label="数量" min-width="80" align="center" />
            <el-table-column prop="totalAmount" label="金额" min-width="100" align="right">
              <template #default="{ row }">
                ¥{{ parseFloat(row.totalAmount || 0).toFixed(2) }}
              </template>
            </el-table-column>
            <el-table-column prop="createTime" label="时间" min-width="160">
              <template #default="{ row }">
                {{ formatTime(row.createTime) }}
              </template>
            </el-table-column>
          </el-table>
          <el-empty v-if="!loading && recentOutbound.length === 0" description="暂无出库记录" :image-size="60" />
        </el-card>
      </el-col>
    </el-row>

    <!-- 库存预警和快捷操作 -->
    <el-row :gutter="20" class="data-row warning-actions-row">
      <el-col :xs="24" :lg="12">
        <el-card class="data-card warning-card" shadow="hover">
          <template #header>
            <div class="card-header">
              <span>
                <el-icon style="color: #F56C6C;"><Warning /></el-icon>
                库存预警
              </span>
              <el-button type="danger" link @click="goWarning">查看全部</el-button>
            </div>
          </template>
          <el-table :data="warningList" stripe size="small" v-loading="loading">
            <el-table-column prop="goodsName" label="货物名称" show-overflow-tooltip />
            <el-table-column prop="warehouseName" label="仓库" width="100" />
            <el-table-column prop="quantity" label="当前库存" width="90" align="center">
              <template #default="{ row }">
                <el-tag type="danger">{{ row.quantity }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="warningQuantity" label="预警值" width="80" align="center" />
          </el-table>
          <el-empty v-if="!loading && warningList.length === 0" description="暂无库存预警" :image-size="60" />
        </el-card>
      </el-col>
      <el-col :xs="24" :lg="12">
        <el-card class="data-card quick-actions" shadow="hover">
          <template #header>
            <div class="card-header">
              <span>快捷操作</span>
            </div>
          </template>
          <div class="action-grid">
            <div class="action-item" @click="goInboundCreate">
              <el-icon class="action-icon" style="background-color: #409EFF;"><Download /></el-icon>
              <span>入库登记</span>
            </div>
            <div class="action-item" @click="goOutboundCreate">
              <el-icon class="action-icon" style="background-color: #67C23A;"><Upload /></el-icon>
              <span>出库登记</span>
            </div>
            <div class="action-item" @click="goGoodsList">
              <el-icon class="action-icon" style="background-color: #E6A23C;"><Box /></el-icon>
              <span>货物管理</span>
            </div>
            <div class="action-item" @click="goInventoryList">
              <el-icon class="action-icon" style="background-color: #909399;"><Files /></el-icon>
              <span>库存查询</span>
            </div>
            <div class="action-item" @click="goInventoryCheck">
              <el-icon class="action-icon" style="background-color: #F56C6C;"><Checked /></el-icon>
              <span>库存盘点</span>
            </div>
            <div class="action-item" @click="goReport">
              <el-icon class="action-icon" style="background-color: #9B59B6;"><DataAnalysis /></el-icon>
              <span>报表统计</span>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 仓库容量 -->
    <el-row :gutter="20" class="data-row" v-if="warehouseCapacity.length > 0">
      <el-col :span="24">
        <el-card class="data-card" shadow="hover">
          <template #header>
            <div class="card-header">
              <span>仓库容量使用情况</span>
            </div>
          </template>
          <div class="warehouse-capacity">
            <div v-for="warehouse in warehouseCapacity" :key="warehouse.id" class="capacity-item">
              <div class="capacity-info">
                <span class="capacity-name">{{ warehouse.warehouseName }}</span>
                <span class="capacity-detail">{{ formatNumber(warehouse.usedCapacity) }} / {{ formatNumber(warehouse.capacity) }}</span>
              </div>
              <el-progress
                :percentage="getCapacityPercentage(warehouse)"
                :color="getProgressColor(warehouse.usedCapacity / warehouse.capacity)"
                :stroke-width="12"
              />
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useWarehouseStore } from '@/stores/warehouse'
import * as echarts from 'echarts'

const router = useRouter()
const warehouseStore = useWarehouseStore()

const trendChartRef = ref(null)
const pieChartRef = ref(null)
const trendType = ref('week')
const loading = ref(false)
const chartLoading = ref(false)
const pieLoading = ref(false)
const categoryData = ref([])
const warehouseCapacity = ref([])

let trendChart = null
let pieChart = null

const statistics = computed(() => warehouseStore.statistics || {})
const warningList = computed(() => warehouseStore.warningInventory?.slice(0, 5) || [])
const recentInbound = computed(() => warehouseStore.inboundRecords?.slice(0, 5) || [])
const recentOutbound = computed(() => warehouseStore.outboundRecords?.slice(0, 5) || [])

function formatNumber(value) {
  if (!value) return '0'
  return Number(value).toLocaleString()
}

function formatMoney(value) {
  if (!value) return '¥0'
  const num = Number(value)
  if (num >= 10000) {
    return '¥' + (num / 10000).toFixed(1) + '万'
  }
  return '¥' + num.toLocaleString()
}

function formatTime(time) {
  if (!time) return '-'
  const date = new Date(time)
  return date.toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

function getProgressColor(ratio) {
  if (ratio >= 0.9) return '#F56C6C'
  if (ratio >= 0.7) return '#E6A23C'
  return '#67C23A'
}

function getCapacityPercentage(warehouse) {
  if (!warehouse.capacity || warehouse.capacity === 0) return 0
  return Math.min(100, Math.round(warehouse.usedCapacity / warehouse.capacity * 100))
}

async function initTrendChart() {
  if (!trendChartRef.value) return

  chartLoading.value = true
  trendChart = echarts.init(trendChartRef.value)

  try {
    const chartData = await warehouseStore.fetchChartData(trendType.value)
    const dates = chartData?.days || []
    const inboundData = chartData?.inboundData || []
    const outboundData = chartData?.outboundData || []

    const option = {
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' }
      },
      legend: {
        data: ['入库', '出库'],
        top: 10
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        containLabel: true
      },
      xAxis: {
        type: 'category',
        data: dates,
        axisLine: { lineStyle: { color: '#dcdfe6' } },
        axisLabel: { color: '#606266' }
      },
      yAxis: {
        type: 'value',
        minInterval: 1,
        axisLine: { show: false },
        axisTick: { show: false },
        splitLine: { lineStyle: { color: '#ebeef5' } },
        axisLabel: { color: '#606266' }
      },
      series: [
        {
          name: '入库',
          type: 'bar',
          data: inboundData,
          itemStyle: { color: '#409EFF', borderRadius: [4, 4, 0, 0] }
        },
        {
          name: '出库',
          type: 'bar',
          data: outboundData,
          itemStyle: { color: '#67C23A', borderRadius: [4, 4, 0, 0] }
        }
      ]
    }

    trendChart.setOption(option)
  } catch (e) {
    console.error('加载图表数据失败', e)
  } finally {
    chartLoading.value = false
  }
}

async function initPieChart() {
  if (!pieChartRef.value) return

  pieLoading.value = true
  pieChart = echarts.init(pieChartRef.value)

  try {
    const data = await warehouseStore.fetchCategoryDistribution()
    categoryData.value = data || []

    if (categoryData.value.length === 0) {
      pieChart.clear()
      return
    }

    const option = {
      tooltip: {
        trigger: 'item',
        formatter: '{b}: {c} ({d}%)'
      },
      legend: {
        orient: 'vertical',
        right: 10,
        top: 'center'
      },
      series: [
        {
          type: 'pie',
          radius: ['45%', '70%'],
          center: ['35%', '50%'],
          avoidLabelOverlap: false,
          itemStyle: {
            borderRadius: 8,
            borderColor: '#fff',
            borderWidth: 2
          },
          label: {
            show: false,
            position: 'center'
          },
          emphasis: {
            label: {
              show: true,
              fontSize: 16,
              fontWeight: 'bold'
            }
          },
          labelLine: { show: false },
          data: categoryData.value,
          color: ['#409EFF', '#67C23A', '#E6A23C', '#F56C6C', '#9B59B6', '#3498DB']
        }
      ]
    }

    pieChart.setOption(option)
  } catch (e) {
    console.error('加载饼图数据失败', e)
  } finally {
    pieLoading.value = false
  }
}

async function loadWarehouseCapacity() {
  try {
    const data = await warehouseStore.fetchWarehouseCapacity()
    warehouseCapacity.value = data || []
  } catch (e) {
    console.error('加载仓库容量失败', e)
  }
}

function handleResize() {
  trendChart?.resize()
  pieChart?.resize()
}

// 路由跳转
function goWarning() { router.push('/inventory/warning') }
function goInboundList() { router.push('/inbound/list') }
function goOutboundList() { router.push('/outbound/list') }
function goInboundCreate() { router.push('/inbound/create') }
function goOutboundCreate() { router.push('/outbound/create') }
function goGoodsList() { router.push('/goods/list') }
function goInventoryList() { router.push('/inventory/list') }
function goInventoryCheck() { router.push('/inventory/check') }
function goReport() { router.push('/report/inbound') }

async function loadData() {
  loading.value = true
  try {
    await Promise.all([
      warehouseStore.fetchStats(),
      warehouseStore.fetchGoods(),
      warehouseStore.fetchWarehouses(),
      warehouseStore.fetchLocations(),
      warehouseStore.fetchWarningInventory(),
      warehouseStore.fetchInboundRecords({ page: 1, pageSize: 5 }),
      warehouseStore.fetchOutboundRecords({ page: 1, pageSize: 5 })
    ])
  } catch (e) {
    console.error('加载数据失败', e)
  } finally {
    loading.value = false
  }
}

watch(trendType, () => {
  initTrendChart()
})

onMounted(async () => {
  await loadData()
  initTrendChart()
  initPieChart()
  loadWarehouseCapacity()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  trendChart?.dispose()
  pieChart?.dispose()
})
</script>

<style scoped>
.dashboard-container {
  padding: 0;
}

.stat-cards {
  margin-bottom: 20px;
}

.stat-card {
  margin-bottom: 10px;
}

.stat-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.stat-info {
  flex: 1;
}

.stat-title {
  font-size: 14px;
  color: #909399;
  margin: 0 0 8px;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #303133;
  margin: 0 0 8px;
}

.stat-sub {
  font-size: 12px;
  color: #909399;
  margin: 0;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  color: #fff;
}

.stat-card.mini {
  cursor: default;
}

.stat-card.mini.warning {
  cursor: pointer;
}

.mini-stat {
  display: flex;
  align-items: center;
  gap: 16px;
}

.mini-icon {
  font-size: 36px;
}

.mini-info {
  flex: 1;
}

.mini-value {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  margin: 0;
}

.mini-title {
  font-size: 13px;
  color: #909399;
  margin: 4px 0 0;
}

.chart-row,
.data-row {
  margin-bottom: 20px;
}

.chart-card,
.data-card {
  margin-bottom: 10px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.chart-container {
  height: 300px;
}

.action-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  padding: 10px 0;
}

.action-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  padding: 15px;
  border-radius: 8px;
  transition: background-color 0.3s;
}

.action-item:hover {
  background-color: #f5f7fa;
}

.action-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  color: #fff;
}

.action-item span {
  font-size: 13px;
  color: #606266;
}

.warehouse-capacity {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.capacity-item {
  padding: 0 10px;
}

.capacity-info {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
}

.capacity-name {
  font-size: 14px;
  color: #303133;
}

.capacity-detail {
  font-size: 13px;
  color: #909399;
}

/* 入库出库记录高度一致且占满宽度 */
.records-row {
  display: flex;
  flex-wrap: wrap;
}

.records-row > .el-col {
  display: flex;
}

.records-row .records-card {
  flex: 1;
  display: flex;
  flex-direction: column;
  width: 100%;
}

.records-row .records-card :deep(.el-card__body) {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.records-table {
  width: 100% !important;
  flex: 1;
}

/* 库存预警和快捷操作高度一致 */
.warning-actions-row {
  display: flex;
  flex-wrap: wrap;
}

.warning-actions-row > .el-col {
  display: flex;
}

.warning-actions-row .data-card {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.warning-actions-row .data-card :deep(.el-card__body) {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.warning-card :deep(.el-table) {
  flex: 1;
}
</style>
