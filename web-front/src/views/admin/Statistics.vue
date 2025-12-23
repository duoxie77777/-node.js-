<template>
  <div class="statistics-page">
    <el-row :gutter="20" style="margin-bottom: 20px">
      <el-col :span="6" v-for="stat in stats" :key="stat.title">
        <el-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon" :style="{ backgroundColor: stat.color }">
              <el-icon :size="32"><component :is="stat.icon" /></el-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ stat.value }}</div>
              <div class="stat-title">{{ stat.title }}</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20">
      <el-col :span="12">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>出入库趋势</span>
            </div>
          </template>
          <div class="chart-container">
            <div class="chart-placeholder">图表区域（可集成ECharts等图表库）</div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>货物分类统计</span>
            </div>
          </template>
          <div class="chart-container">
            <div class="chart-placeholder">图表区域（可集成ECharts等图表库）</div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="24">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>库存明细统计</span>
            </div>
          </template>
          <el-table :data="tableData" style="width: 100%">
            <el-table-column prop="goodsCode" label="货物编号" width="120" />
            <el-table-column prop="goodsName" label="货物名称" />
            <el-table-column prop="category" label="分类" width="120" />
            <el-table-column prop="inboundCount" label="入库次数" width="100" />
            <el-table-column prop="outboundCount" label="出库次数" width="100" />
            <el-table-column prop="totalInbound" label="累计入库" width="120" />
            <el-table-column prop="totalOutbound" label="累计出库" width="120" />
            <el-table-column prop="currentStock" label="当前库存" width="120" />
            <el-table-column prop="unit" label="单位" width="80" />
          </el-table>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const stats = ref([
  { title: '总货物种类', value: '156', icon: 'Box', color: '#409eff' },
  { title: '本月入库', value: '1,234', icon: 'Plus', color: '#67c23a' },
  { title: '本月出库', value: '987', icon: 'Minus', color: '#e6a23c' },
  { title: '库存总值', value: '¥1,234,567', icon: 'Money', color: '#f56c6c' }
])

const tableData = ref([
  {
    goodsCode: 'GOODS001',
    goodsName: '商品A',
    category: '电子产品',
    inboundCount: 25,
    outboundCount: 18,
    totalInbound: 5000,
    totalOutbound: 3200,
    currentStock: 1800,
    unit: '件'
  },
  {
    goodsCode: 'GOODS002',
    goodsName: '商品B',
    category: '日用品',
    inboundCount: 30,
    outboundCount: 22,
    totalInbound: 3000,
    totalOutbound: 2500,
    currentStock: 500,
    unit: '箱'
  },
  {
    goodsCode: 'GOODS003',
    goodsName: '商品C',
    category: '食品',
    inboundCount: 20,
    outboundCount: 15,
    totalInbound: 2000,
    totalOutbound: 1800,
    currentStock: 200,
    unit: '千克'
  }
])
</script>

<style scoped>
.statistics-page {
  padding: 0;
}

.stat-card {
  margin-bottom: 20px;
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 20px;
}

.stat-icon {
  width: 64px;
  height: 64px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 8px;
}

.stat-title {
  font-size: 14px;
  color: #909399;
}

.card-header {
  font-weight: 500;
  color: #303133;
}

.chart-container {
  height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.chart-placeholder {
  color: #909399;
  font-size: 14px;
}
</style>

