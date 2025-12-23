<template>
  <div class="report-container">
    <!-- 筛选条件 -->
    <el-card class="filter-card" shadow="never">
      <el-form :model="filterForm" inline>
        <el-form-item label="统计时间">
          <el-date-picker
            v-model="filterForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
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
        <el-form-item label="供应商">
          <el-select v-model="filterForm.supplierId" placeholder="全部供应商" clearable>
            <el-option
              v-for="item in warehouseStore.suppliers"
              :key="item.id"
              :label="item.supplierName"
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
      <el-col :xs="24" :sm="8">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-content">
            <div class="stat-icon" style="background-color: #409EFF;">
              <el-icon><Document /></el-icon>
            </div>
            <div class="stat-info">
              <p class="stat-value">{{ statistics.totalCount }}</p>
              <p class="stat-label">入库单数</p>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="24" :sm="8">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-content">
            <div class="stat-icon" style="background-color: #67C23A;">
              <el-icon><Box /></el-icon>
            </div>
            <div class="stat-info">
              <p class="stat-value">{{ statistics.totalQuantity.toLocaleString() }}</p>
              <p class="stat-label">入库总数量</p>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :xs="24" :sm="8">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-content">
            <div class="stat-icon" style="background-color: #E6A23C;">
              <el-icon><Money /></el-icon>
            </div>
            <div class="stat-info">
              <p class="stat-value">¥{{ formatMoney(statistics.totalAmount) }}</p>
              <p class="stat-label">入库总金额</p>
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
            <span>入库趋势</span>
          </template>
          <div ref="trendChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :xs="24" :lg="12">
        <el-card shadow="hover">
          <template #header>
            <span>供应商入库占比</span>
          </template>
          <div ref="pieChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 明细表格 -->
    <el-card shadow="never" class="table-card">
      <template #header>
        <span>入库明细统计</span>
      </template>
      <el-table :data="detailData" stripe border show-summary :summary-method="getSummary">
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column prop="goodsName" label="货物名称" min-width="150" />
        <el-table-column prop="supplierName" label="供应商" width="150" />
        <el-table-column prop="warehouseName" label="入库仓库" width="100" />
        <el-table-column prop="quantity" label="入库数量" width="100" align="center" />
        <el-table-column prop="totalAmount" label="入库金额" width="120" align="right">
          <template #default="{ row }">
            ¥{{ row.totalAmount.toLocaleString() }}
          </template>
        </el-table-column>
        <el-table-column prop="avgPrice" label="平均单价" width="100" align="right">
          <template #default="{ row }">
            ¥{{ row.avgPrice.toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="count" label="入库次数" width="90" align="center" />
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

const trendChartRef = ref(null)
const pieChartRef = ref(null)
let trendChart = null
let pieChart = null

const filterForm = reactive({
  dateRange: [],
  warehouseId: '',
  supplierId: ''
})

const statistics = computed(() => {
  const records = warehouseStore.inboundRecords
  return {
    totalCount: records.length,
    totalQuantity: records.reduce((sum, r) => sum + (r.quantity || 0), 0),
    totalAmount: records.reduce((sum, r) => sum + (r.totalAmount || 0), 0)
  }
})

// 按货物汇总的明细数据
const detailData = computed(() => {
  const map = new Map()
  warehouseStore.inboundRecords.forEach(record => {
    const key = `${record.goodsId}-${record.supplierId}`
    const goods = warehouseStore.goods.find(g => g.id === record.goodsId)
    const supplier = warehouseStore.suppliers.find(s => s.id === record.supplierId)
    const warehouse = warehouseStore.warehouses.find(w => w.id === record.warehouseId)
    
    if (map.has(key)) {
      const item = map.get(key)
      item.quantity += record.quantity || 0
      item.totalAmount += record.totalAmount || 0
      item.count += 1
    } else {
      map.set(key, {
        goodsName: goods?.goodsName || record.goodsName || '未知',
        supplierName: supplier?.supplierName || record.supplierName || '未知',
        warehouseName: warehouse?.warehouseName || record.warehouseName || '未知',
        quantity: record.quantity || 0,
        totalAmount: record.totalAmount || 0,
        count: 1
      })
    }
  })
  return Array.from(map.values()).map(item => ({
    ...item,
    avgPrice: item.quantity > 0 ? item.totalAmount / item.quantity : 0
  }))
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
    } else if (column.property === 'totalAmount') {
      sums[index] = '¥' + data.reduce((sum, item) => sum + item.totalAmount, 0).toLocaleString()
    } else if (column.property === 'count') {
      sums[index] = data.reduce((sum, item) => sum + item.count, 0)
    } else {
      sums[index] = ''
    }
  })
  return sums
}

function initTrendChart() {
  if (!trendChartRef.value) return
  
  trendChart = echarts.init(trendChartRef.value)
  
  const option = {
    tooltip: { trigger: 'axis' },
    legend: { data: ['入库金额', '入库数量'] },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: {
      type: 'category',
      data: ['12/17', '12/18', '12/19', '12/20', '12/21', '12/22', '12/23']
    },
    yAxis: [
      { type: 'value', name: '金额', axisLabel: { formatter: v => v >= 10000 ? v/10000 + '万' : v } },
      { type: 'value', name: '数量' }
    ],
    series: [
      {
        name: '入库金额',
        type: 'bar',
        data: [13000, 870000, 700000, 750000, 0, 0, 0],
        itemStyle: { color: '#409EFF' }
      },
      {
        name: '入库数量',
        type: 'line',
        yAxisIndex: 1,
        data: [200, 150, 50, 100, 0, 0, 0],
        itemStyle: { color: '#67C23A' }
      }
    ]
  }
  
  trendChart.setOption(option)
}

function initPieChart() {
  if (!pieChartRef.value) return
  
  pieChart = echarts.init(pieChartRef.value)
  
  // 按供应商汇总
  const supplierData = []
  const supplierMap = new Map()
  warehouseStore.inboundRecords.forEach(record => {
    if (supplierMap.has(record.supplierId)) {
      supplierMap.set(record.supplierId, supplierMap.get(record.supplierId) + (record.totalAmount || 0))
    } else {
      supplierMap.set(record.supplierId, record.totalAmount || 0)
    }
  })
  supplierMap.forEach((value, key) => {
    const supplier = warehouseStore.suppliers.find(s => s.id === key)
    supplierData.push({ name: supplier?.supplierName || '未知', value })
  })
  
  const option = {
    tooltip: { trigger: 'item', formatter: '{b}: ¥{c} ({d}%)' },
    legend: { orient: 'vertical', right: 10, top: 'center' },
    series: [{
      type: 'pie',
      radius: ['40%', '70%'],
      center: ['40%', '50%'],
      avoidLabelOverlap: false,
      itemStyle: { borderRadius: 8, borderColor: '#fff', borderWidth: 2 },
      label: { show: false },
      emphasis: { label: { show: true, fontSize: 14, fontWeight: 'bold' } },
      data: supplierData,
      color: ['#409EFF', '#67C23A', '#E6A23C', '#F56C6C', '#909399']
    }]
  }
  
  pieChart.setOption(option)
}

function handleResize() {
  trendChart?.resize()
  pieChart?.resize()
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
      warehouseStore.fetchSuppliers(),
      warehouseStore.fetchGoods()
    ])
    await warehouseStore.fetchInboundRecords()
    
    // 数据加载完成后初始化图表
    initTrendChart()
    initPieChart()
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
  trendChart?.dispose()
  pieChart?.dispose()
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
