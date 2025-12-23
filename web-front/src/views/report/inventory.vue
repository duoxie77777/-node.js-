<template>
  <div class="report-container">
    <!-- 筛选条件 -->
    <el-card class="filter-card" shadow="never">
      <el-form :model="filterForm" inline>
        <el-form-item label="仓库">
          <el-select v-model="filterForm.warehouseId" placeholder="全部仓库" clearable>
            <el-option
              v-for="item in warehouseStore.warehouses"
              :key="item.id"
              :label="item.warehouseName"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="分类">
          <el-select v-model="filterForm.categoryId" placeholder="全部分类" clearable>
            <el-option
              v-for="item in warehouseStore.categories"
              :key="item.id"
              :label="item.categoryName"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleQuery">
            <el-icon><Search /></el-icon>查询
          </el-button>
          <el-button type="success" @click="handleExport">
            <el-icon><Download /></el-icon>导出报表
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 统计概览 -->
    <el-row :gutter="20" class="stat-row">
      <el-col :xs="12" :sm="6">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-content">
            <div class="stat-icon" style="background-color: #409EFF;">
              <el-icon><Box /></el-icon>
            </div>
            <div class="stat-info">
              <p class="stat-value">{{ statistics.goodsCount }}</p>
              <p class="stat-label">货物种类</p>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="12" :sm="6">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-content">
            <div class="stat-icon" style="background-color: #67C23A;">
              <el-icon><Files /></el-icon>
            </div>
            <div class="stat-info">
              <p class="stat-value">{{ statistics.totalQuantity.toLocaleString() }}</p>
              <p class="stat-label">库存总量</p>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="12" :sm="6">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-content">
            <div class="stat-icon" style="background-color: #E6A23C;">
              <el-icon><Money /></el-icon>
            </div>
            <div class="stat-info">
              <p class="stat-value">¥{{ formatMoney(statistics.totalValue) }}</p>
              <p class="stat-label">库存总价值</p>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="12" :sm="6">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-content">
            <div class="stat-icon" style="background-color: #F56C6C;">
              <el-icon><Warning /></el-icon>
            </div>
            <div class="stat-info">
              <p class="stat-value">{{ statistics.warningCount }}</p>
              <p class="stat-label">预警数量</p>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 图表区域 -->
    <el-row :gutter="20" class="chart-row">
      <el-col :xs="24" :lg="12">
        <el-card shadow="hover">
          <template #header>
            <span>各仓库库存分布</span>
          </template>
          <div ref="warehouseChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :xs="24" :lg="12">
        <el-card shadow="hover">
          <template #header>
            <span>分类库存占比</span>
          </template>
          <div ref="categoryChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 库存排行 -->
    <el-row :gutter="20" class="chart-row">
      <el-col :xs="24" :lg="12">
        <el-card shadow="hover">
          <template #header>
            <span>库存数量TOP10</span>
          </template>
          <div ref="topQuantityChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :xs="24" :lg="12">
        <el-card shadow="hover">
          <template #header>
            <span>库存价值TOP10</span>
          </template>
          <div ref="topValueChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 明细表格 -->
    <el-card shadow="never" class="table-card">
      <template #header>
        <span>库存明细统计</span>
      </template>
      <el-table :data="detailData" stripe border show-summary :summary-method="getSummary">
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column prop="goodsCode" label="货物编码" width="100" />
        <el-table-column prop="goodsName" label="货物名称" min-width="150" />
        <el-table-column prop="warehouseName" label="仓库" width="100" />
        <el-table-column prop="locationCode" label="库位" width="90" />
        <el-table-column prop="quantity" label="库存数量" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="row.quantity <= row.warningQuantity ? 'danger' : 'success'">
              {{ row.quantity }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="unit" label="单位" width="60" align="center" />
        <el-table-column prop="costPrice" label="成本单价" width="100" align="right">
          <template #default="{ row }">
            ¥{{ row.costPrice?.toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column label="库存价值" width="120" align="right">
          <template #default="{ row }">
            ¥{{ (row.quantity * (row.costPrice || 0)).toLocaleString() }}
          </template>
        </el-table-column>
        <el-table-column prop="warningQuantity" label="预警值" width="80" align="center" />
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue'
import { useWarehouseStore } from '@/stores/warehouse'
import { ElMessage } from 'element-plus'
import * as echarts from 'echarts'

const warehouseStore = useWarehouseStore()
const loading = ref(false)

const warehouseChartRef = ref(null)
const categoryChartRef = ref(null)
const topQuantityChartRef = ref(null)
const topValueChartRef = ref(null)
let warehouseChart = null
let categoryChart = null
let topQuantityChart = null
let topValueChart = null

const filterForm = reactive({
  warehouseId: '',
  categoryId: ''
})

const statistics = computed(() => {
  const inv = warehouseStore.inventory
  let totalValue = 0
  inv.forEach(item => {
    const goods = warehouseStore.goods.find(g => g.id === item.goodsId)
    totalValue += (item.quantity || 0) * (goods?.costPrice || 0)
  })
  
  return {
    goodsCount: new Set(inv.map(i => i.goodsId)).size,
    totalQuantity: inv.reduce((sum, i) => sum + (i.quantity || 0), 0),
    totalValue,
    warningCount: warehouseStore.warningInventory.length
  }
})

const detailData = computed(() => {
  return warehouseStore.inventory.map(item => {
    const goods = warehouseStore.goods.find(g => g.id === item.goodsId)
    return {
      ...item,
      costPrice: goods?.costPrice || 0
    }
  })
})

function formatMoney(value) {
  if (value >= 10000) {
    return (value / 10000).toFixed(2) + '万'
  }
  return value.toLocaleString()
}

function getSummary({ columns, data }) {
  const sums = []
  columns.forEach((column, index) => {
    if (index === 0) {
      sums[index] = '合计'
      return
    }
    if (column.property === 'quantity') {
      sums[index] = data.reduce((sum, item) => sum + item.quantity, 0)
    } else {
      sums[index] = ''
    }
  })
  return sums
}

function initWarehouseChart() {
  if (!warehouseChartRef.value) return
  
  warehouseChart = echarts.init(warehouseChartRef.value)
  
  const warehouseData = warehouseStore.warehouses.map(w => {
    const quantity = warehouseStore.inventory
      .filter(i => i.warehouseId === w.id)
      .reduce((sum, i) => sum + (i.quantity || 0), 0)
    return { name: w.warehouseName, value: quantity }
  })
  
  const option = {
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: { type: 'category', data: warehouseData.map(d => d.name) },
    yAxis: { type: 'value', name: '库存数量' },
    series: [{
      type: 'bar',
      data: warehouseData.map(d => d.value),
      itemStyle: {
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
          { offset: 0, color: '#409EFF' },
          { offset: 1, color: '#79bbff' }
        ])
      },
      barWidth: 40
    }]
  }
  
  warehouseChart.setOption(option)
}

function initCategoryChart() {
  if (!categoryChartRef.value) return
  
  categoryChart = echarts.init(categoryChartRef.value)
  
  const categoryData = []
  warehouseStore.categories.filter(c => c.parentId === 0).forEach(category => {
    const goodsIds = warehouseStore.goods
      .filter(g => g.categoryId === category.id || 
        warehouseStore.categories.find(c => c.id === g.categoryId)?.parentId === category.id)
      .map(g => g.id)
    const quantity = warehouseStore.inventory
      .filter(i => goodsIds.includes(i.goodsId))
      .reduce((sum, i) => sum + (i.quantity || 0), 0)
    if (quantity > 0) {
      categoryData.push({ name: category.categoryName, value: quantity })
    }
  })
  
  const option = {
    tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
    legend: { orient: 'vertical', right: 10, top: 'center' },
    series: [{
      type: 'pie',
      radius: ['40%', '70%'],
      center: ['40%', '50%'],
      avoidLabelOverlap: false,
      itemStyle: { borderRadius: 8, borderColor: '#fff', borderWidth: 2 },
      label: { show: false },
      emphasis: { label: { show: true, fontSize: 14, fontWeight: 'bold' } },
      data: categoryData,
      color: ['#409EFF', '#67C23A', '#E6A23C', '#F56C6C', '#909399']
    }]
  }
  
  categoryChart.setOption(option)
}

function initTopQuantityChart() {
  if (!topQuantityChartRef.value) return
  
  topQuantityChart = echarts.init(topQuantityChartRef.value)
  
  const topData = [...warehouseStore.inventory]
    .sort((a, b) => (b.quantity || 0) - (a.quantity || 0))
    .slice(0, 10)
    .reverse()
  
  const option = {
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: { type: 'value' },
    yAxis: { type: 'category', data: topData.map(d => d.goodsName || '未知') },
    series: [{
      type: 'bar',
      data: topData.map(d => d.quantity || 0),
      itemStyle: { color: '#67C23A' }
    }]
  }
  
  topQuantityChart.setOption(option)
}

function initTopValueChart() {
  if (!topValueChartRef.value) return
  
  topValueChart = echarts.init(topValueChartRef.value)
  
  const inventoryWithValue = warehouseStore.inventory.map(item => {
    const goods = warehouseStore.goods.find(g => g.id === item.goodsId)
    return {
      ...item,
      value: (item.quantity || 0) * (goods?.costPrice || 0)
    }
  })
  
  const topData = inventoryWithValue
    .sort((a, b) => b.value - a.value)
    .slice(0, 10)
    .reverse()
  
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      formatter: params => `${params[0].name}: ¥${params[0].value.toLocaleString()}`
    },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: { type: 'value', axisLabel: { formatter: v => v >= 10000 ? v/10000 + '万' : v } },
    yAxis: { type: 'category', data: topData.map(d => d.goodsName || '未知') },
    series: [{
      type: 'bar',
      data: topData.map(d => d.value),
      itemStyle: { color: '#E6A23C' }
    }]
  }
  
  topValueChart.setOption(option)
}

function handleResize() {
  warehouseChart?.resize()
  categoryChart?.resize()
  topQuantityChart?.resize()
  topValueChart?.resize()
}

function handleQuery() {
  ElMessage.success('查询成功')
}

function handleExport() {
  ElMessage.success('导出功能开发中')
}

async function loadData() {
  loading.value = true
  try {
    await Promise.all([
      warehouseStore.fetchWarehouses(),
      warehouseStore.fetchCategories(),
      warehouseStore.fetchGoods(),
      warehouseStore.fetchLocations()
    ])
    await warehouseStore.fetchInventory()
    await warehouseStore.fetchWarningInventory()
    
    // 数据加载完成后初始化图表
    initWarehouseChart()
    initCategoryChart()
    initTopQuantityChart()
    initTopValueChart()
  } catch (e) {
    console.error('加载数据失败', e)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadData()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  warehouseChart?.dispose()
  categoryChart?.dispose()
  topQuantityChart?.dispose()
  topValueChart?.dispose()
})
</script>

<style scoped>
.report-container {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.filter-card :deep(.el-card__body) {
  padding-bottom: 0;
}

.stat-row {
  margin-bottom: 0;
}

.stat-card {
  margin-bottom: 10px;
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 16px;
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

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
  margin: 0;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin: 4px 0 0;
}

.chart-row {
  margin-bottom: 0;
}

.chart-row .el-card {
  margin-bottom: 10px;
}

.chart-container {
  height: 300px;
}
</style>
