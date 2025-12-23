<template>
  <div class="outbound-list-container">
    <!-- 搜索区域 -->
    <el-card class="search-card" shadow="never">
      <el-form :model="searchForm" inline>
        <el-form-item label="单号">
          <el-input v-model="searchForm.orderNo" placeholder="请输入出库单号" clearable />
        </el-form-item>
        <el-form-item label="货物名称">
          <el-input v-model="searchForm.goodsName" placeholder="请输入货物名称" clearable />
        </el-form-item>
        <el-form-item label="客户">
          <el-select v-model="searchForm.customerId" placeholder="请选择客户" clearable>
            <el-option
              v-for="item in warehouseStore.customers"
              :key="item.id"
              :label="item.customerName"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="仓库">
          <el-select v-model="searchForm.warehouseId" placeholder="请选择仓库" clearable>
            <el-option
              v-for="item in warehouseStore.warehouses"
              :key="item.id"
              :label="item.warehouseName"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="出库时间">
          <el-date-picker
            v-model="searchForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>搜索
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon>重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 数据表格 -->
    <el-card class="table-card" shadow="never">
      <template #header>
        <div class="card-header">
          <span>出库记录</span>
          <div class="header-actions">
            <el-button type="primary" @click="goCreate">
              <el-icon><Plus /></el-icon>新增出库
            </el-button>
            <el-button type="success" @click="handleExport">
              <el-icon><Download /></el-icon>导出
            </el-button>
          </div>
        </div>
      </template>

      <!-- 统计信息 -->
      <div class="stat-bar">
        <el-tag type="info" size="large">
          共 <strong>{{ filteredRecords.length }}</strong> 条记录
        </el-tag>
        <el-tag type="primary" size="large">
          出库总数量：<strong>{{ totalQuantity.toLocaleString() }}</strong>
        </el-tag>
        <el-tag type="danger" size="large">
          出库总金额：<strong>¥{{ totalAmount.toLocaleString() }}</strong>
        </el-tag>
      </div>

      <el-table :data="paginatedRecords" stripe border v-loading="loading">
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column prop="orderNo" label="出库单号" width="160" />
        <el-table-column label="出库类型" width="100">
          <template #default="{ row }">
            {{ getOrderTypeText(row.orderType) }}
          </template>
        </el-table-column>
        <el-table-column label="客户" width="150" show-overflow-tooltip>
          <template #default="{ row }">
            {{ getCustomerName(row.customerId) }}
          </template>
        </el-table-column>
        <el-table-column label="出库仓库" width="120">
          <template #default="{ row }">
            {{ getWarehouseName(row.warehouseId) }}
          </template>
        </el-table-column>
        <el-table-column prop="totalQty" label="总数量" width="80" align="center" />
        <el-table-column label="总金额" width="120" align="right">
          <template #default="{ row }">
            <span class="amount">¥{{ Number(row.totalAmount || 0).toLocaleString() }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="90" align="center">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">
              {{ getStatusText(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="创建时间" width="160">
          <template #default="{ row }">
            {{ formatTime(row.createTime) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right" align="center">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleView(row)">
              <el-icon><View /></el-icon>详情
            </el-button>
            <el-button v-if="row.status === 0" type="success" link size="small" @click="handleAudit(row)">
              <el-icon><Check /></el-icon>审核
            </el-button>
            <el-button v-if="row.status === 1" type="warning" link size="small" @click="handleComplete(row)">
              <el-icon><Finished /></el-icon>完成
            </el-button>
            <el-button type="info" link size="small" @click="handlePrint(row)">
              <el-icon><Printer /></el-icon>打印
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="filteredRecords.length"
          layout="total, sizes, prev, pager, next, jumper"
          background
        />
      </div>
    </el-card>

    <!-- 详情对话框 -->
    <el-dialog v-model="viewDialogVisible" title="出库详情" width="700px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="出库单号">{{ viewData.orderNo }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(viewData.status)">
            {{ getStatusText(viewData.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="出库类型">{{ getOrderTypeText(viewData.orderType) }}</el-descriptions-item>
        <el-descriptions-item label="客户">{{ getCustomerName(viewData.customerId) }}</el-descriptions-item>
        <el-descriptions-item label="出库仓库">{{ getWarehouseName(viewData.warehouseId) }}</el-descriptions-item>
        <el-descriptions-item label="出库总数">{{ viewData.totalQty }}</el-descriptions-item>
        <el-descriptions-item label="总金额">
          <span class="amount">¥{{ Number(viewData.totalAmount || 0).toLocaleString() }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ formatTime(viewData.createTime) }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ viewData.remark || '无' }}</el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useWarehouseStore } from '@/stores/warehouse'
import { getOutboundById, updateOutboundStatus } from '@/api/order'
import { ElMessage, ElMessageBox } from 'element-plus'

const router = useRouter()
const warehouseStore = useWarehouseStore()
const loading = ref(false)

async function loadData() {
  loading.value = true
  try {
    // 先加载基础数据
    await Promise.all([
      warehouseStore.fetchCustomers(),
      warehouseStore.fetchWarehouses(),
      warehouseStore.fetchGoods()
    ])
    // 再加载出库记录
    await warehouseStore.fetchOutboundRecords()
  } catch (e) {
    console.error('加载数据失败', e)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadData()
})

const searchForm = reactive({
  orderNo: '',
  goodsName: '',
  customerId: '',
  warehouseId: '',
  dateRange: []
})

const pagination = reactive({
  page: 1,
  pageSize: 10
})

const viewDialogVisible = ref(false)
const viewData = ref({})

const filteredRecords = computed(() => {
  return warehouseStore.outboundRecords.filter(item => {
    if (searchForm.orderNo && !item.orderNo?.includes(searchForm.orderNo)) return false
    if (searchForm.goodsName && !item.goodsName?.includes(searchForm.goodsName)) return false
    if (searchForm.customerId && item.customerId !== searchForm.customerId) return false
    if (searchForm.warehouseId && item.warehouseId !== searchForm.warehouseId) return false
    if (searchForm.dateRange && searchForm.dateRange.length === 2) {
      const createDate = formatTime(item.createTime).split(' ')[0]
      if (createDate < searchForm.dateRange[0] || createDate > searchForm.dateRange[1]) return false
    }
    return true
  })
})

const paginatedRecords = computed(() => {
  const start = (pagination.page - 1) * pagination.pageSize
  return filteredRecords.value.slice(start, start + pagination.pageSize)
})

const totalQuantity = computed(() => {
  return filteredRecords.value.reduce((sum, item) => sum + (item.totalQty || item.quantity || 0), 0)
})

const totalAmount = computed(() => {
  return filteredRecords.value.reduce((sum, item) => sum + Number(item.totalAmount || 0), 0)
})

// 辅助函数
function getOrderTypeText(type) {
  const types = { sale: '销售出库', transfer: '调拨出库', return: '退货出库', damage: '报损出库', other: '其他出库' }
  return types[type] || type || '销售出库'
}

function getCustomerName(customerId) {
  const customer = warehouseStore.customers.find(c => c.id === customerId)
  return customer?.customerName || '-'
}

function getWarehouseName(warehouseId) {
  const warehouse = warehouseStore.warehouses.find(w => w.id === warehouseId)
  return warehouse?.warehouseName || '-'
}

function getStatusType(status) {
  const types = { 0: 'warning', 1: 'primary', 2: 'success', 3: 'danger' }
  return types[status] || 'info'
}

function getStatusText(status) {
  const texts = { 0: '待审核', 1: '已审核', 2: '已完成', 3: '已取消' }
  return texts[status] || '未知'
}

function formatTime(time) {
  if (!time) return '-'
  return new Date(time).toLocaleString()
}

function handleSearch() {
  pagination.page = 1
}

function handleReset() {
  Object.assign(searchForm, {
    orderNo: '',
    goodsName: '',
    customerId: '',
    warehouseId: '',
    dateRange: []
  })
  pagination.page = 1
}

function goCreate() {
  router.push('/outbound/create')
}

function handleView(row) {
  viewData.value = { ...row }
  viewDialogVisible.value = true
}

function handlePrint(row) {
  ElMessage.info(`打印出库单：${row.orderNo}`)
}

async function handleAudit(row) {
  try {
    await ElMessageBox.confirm('确定要审核通过该出库单吗？', '审核确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await updateOutboundStatus(row.id, 1)
    ElMessage.success('审核成功')
    loadData()
  } catch (e) {
    if (e !== 'cancel') {
      console.error('审核失败', e)
      ElMessage.error('审核失败')
    }
  }
}

async function handleComplete(row) {
  try {
    await ElMessageBox.confirm('确定要完成该出库单吗？完成后将扣减库存。', '完成确认', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await updateOutboundStatus(row.id, 2)
    ElMessage.success('出库完成，库存已更新')
    loadData()
  } catch (e) {
    if (e !== 'cancel') {
      console.error('操作失败', e)
      ElMessage.error('操作失败')
    }
  }
}

function handleExport() {
  ElMessage.success('导出功能开发中')
}
</script>

<style scoped>
.outbound-list-container {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.search-card {
  padding: 10px 0;
}

.search-card :deep(.el-card__body) {
  padding-bottom: 0;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.stat-bar {
  display: flex;
  gap: 16px;
  margin-bottom: 16px;
}

.amount {
  color: #F56C6C;
  font-weight: bold;
}

.pagination-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}
</style>
