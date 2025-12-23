<template>
  <div class="inventory-list-container">
    <!-- 搜索区域 -->
    <el-card class="search-card" shadow="never">
      <el-form :model="searchForm" inline>
        <el-form-item label="货物编码">
          <el-input v-model="searchForm.goodsCode" placeholder="请输入货物编码" clearable />
        </el-form-item>
        <el-form-item label="货物名称">
          <el-input v-model="searchForm.goodsName" placeholder="请输入货物名称" clearable />
        </el-form-item>
        <el-form-item label="所属仓库">
          <el-select v-model="searchForm.warehouseId" placeholder="请选择仓库" clearable>
            <el-option
              v-for="item in warehouseStore.warehouses"
              :key="item.id"
              :label="item.warehouseName"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="库位">
          <el-input v-model="searchForm.locationCode" placeholder="请输入库位编码" clearable />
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

    <!-- 库存列表 -->
    <el-card class="table-card" shadow="never">
      <template #header>
        <div class="card-header">
          <span>库存列表</span>
          <div class="header-actions">
            <el-button type="success" @click="handleExport">
              <el-icon><Download /></el-icon>导出
            </el-button>
            <el-button type="warning" @click="handlePrint">
              <el-icon><Printer /></el-icon>打印
            </el-button>
          </div>
        </div>
      </template>

      <!-- 统计信息 -->
      <div class="stat-bar">
        <el-tag type="info" size="large">
          共 <strong>{{ filteredInventory.length }}</strong> 条记录
        </el-tag>
        <el-tag type="primary" size="large">
          库存总量：<strong>{{ totalQuantity.toLocaleString() }}</strong>
        </el-tag>
        <el-tag type="success" size="large">
          库存总价值：<strong>¥{{ totalValue.toLocaleString() }}</strong>
        </el-tag>
      </div>

      <el-table :data="paginatedInventory" stripe border v-loading="loading">
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column prop="goodsCode" label="货物编码" width="100" />
        <el-table-column prop="goodsName" label="货物名称" min-width="150" show-overflow-tooltip />
        <el-table-column prop="warehouseName" label="所属仓库" width="120" />
        <el-table-column prop="locationCode" label="库位" width="100" />
        <el-table-column prop="quantity" label="库存数量" width="100" align="center">
          <template #default="{ row }">
            <el-tag
              :type="row.quantity <= row.warningQuantity ? 'danger' : 'success'"
              effect="plain"
            >
              {{ row.quantity }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="unit" label="单位" width="60" align="center" />
        <el-table-column prop="warningQuantity" label="预警值" width="80" align="center" />
        <el-table-column label="库存状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag v-if="row.quantity <= row.warningQuantity" type="danger">库存不足</el-tag>
            <el-tag v-else-if="row.quantity <= row.warningQuantity * 1.5" type="warning">库存偏低</el-tag>
            <el-tag v-else type="success">库存充足</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="库存价值" width="120" align="right">
          <template #default="{ row }">
            ¥{{ getInventoryValue(row).toLocaleString() }}
          </template>
        </el-table-column>
        <el-table-column prop="lastUpdateTime" label="最后更新" width="110" />
        <el-table-column label="操作" width="150" fixed="right" align="center">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleView(row)">
              <el-icon><View /></el-icon>详情
            </el-button>
            <el-button type="warning" link size="small" @click="handleAdjust(row)">
              <el-icon><Edit /></el-icon>调整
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
          :total="filteredInventory.length"
          layout="total, sizes, prev, pager, next, jumper"
          background
        />
      </div>
    </el-card>

    <!-- 库存详情对话框 -->
    <el-dialog v-model="viewDialogVisible" title="库存详情" width="700px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="货物编码">{{ viewData.goodsCode }}</el-descriptions-item>
        <el-descriptions-item label="货物名称">{{ viewData.goodsName }}</el-descriptions-item>
        <el-descriptions-item label="所属仓库">{{ viewData.warehouseName }}</el-descriptions-item>
        <el-descriptions-item label="库位编码">{{ viewData.locationCode }}</el-descriptions-item>
        <el-descriptions-item label="当前库存">
          <el-tag :type="viewData.quantity <= viewData.warningQuantity ? 'danger' : 'success'">
            {{ viewData.quantity }} {{ viewData.unit }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="预警数量">{{ viewData.warningQuantity }} {{ viewData.unit }}</el-descriptions-item>
        <el-descriptions-item label="最后更新时间" :span="2">{{ viewData.lastUpdateTime }}</el-descriptions-item>
      </el-descriptions>
      
      <el-divider content-position="left">出入库记录</el-divider>
      <el-table :data="inventoryRecords" stripe size="small" max-height="300">
        <el-table-column prop="type" label="类型" width="80" align="center">
          <template #default="{ row }">
            <el-tag :type="row.type === 'in' ? 'success' : 'danger'">
              {{ row.type === 'in' ? '入库' : '出库' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="orderNo" label="单号" width="160" />
        <el-table-column prop="quantity" label="数量" width="80" align="center" />
        <el-table-column prop="operator" label="操作人" width="100" />
        <el-table-column prop="createTime" label="时间" />
      </el-table>
    </el-dialog>

    <!-- 库存调整对话框 -->
    <el-dialog
      v-model="adjustDialogVisible"
      title="库存调整"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="adjustFormRef"
        :model="adjustForm"
        :rules="adjustRules"
        label-width="100px"
      >
        <el-form-item label="货物名称">
          <el-input :value="adjustForm.goodsName" disabled />
        </el-form-item>
        <el-form-item label="当前库存">
          <el-input :value="adjustForm.currentQuantity + ' ' + adjustForm.unit" disabled />
        </el-form-item>
        <el-form-item label="调整类型" prop="adjustType">
          <el-radio-group v-model="adjustForm.adjustType">
            <el-radio label="add">增加</el-radio>
            <el-radio label="reduce">减少</el-radio>
            <el-radio label="set">设置为</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="调整数量" prop="adjustQuantity">
          <el-input-number v-model="adjustForm.adjustQuantity" :min="0" style="width: 100%;" />
        </el-form-item>
        <el-form-item label="调整后库存">
          <el-tag type="primary" size="large">{{ adjustedQuantity }} {{ adjustForm.unit }}</el-tag>
        </el-form-item>
        <el-form-item label="调整原因" prop="reason">
          <el-input v-model="adjustForm.reason" type="textarea" :rows="3" placeholder="请输入调整原因" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="adjustDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleAdjustSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useWarehouseStore } from '@/stores/warehouse'
import { adjustInventory } from '@/api/inventory'
import { ElMessage } from 'element-plus'

const warehouseStore = useWarehouseStore()
const loading = ref(false)

async function loadData() {
  loading.value = true
  try {
    // 先加载基础数据
    await Promise.all([
      warehouseStore.fetchWarehouses(),
      warehouseStore.fetchGoods(),
      warehouseStore.fetchLocations()
    ])
    // 再加载库存数据（需要关联上面的基础数据）
    await warehouseStore.fetchInventory()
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
  goodsCode: '',
  goodsName: '',
  warehouseId: '',
  locationCode: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 10
})

const viewDialogVisible = ref(false)
const adjustDialogVisible = ref(false)
const viewData = ref({})
const adjustFormRef = ref(null)

const adjustForm = reactive({
  id: null,
  goodsName: '',
  currentQuantity: 0,
  unit: '',
  adjustType: 'add',
  adjustQuantity: 0,
  reason: ''
})

const adjustRules = {
  adjustType: [{ required: true, message: '请选择调整类型', trigger: 'change' }],
  adjustQuantity: [{ required: true, message: '请输入调整数量', trigger: 'blur' }],
  reason: [{ required: true, message: '请输入调整原因', trigger: 'blur' }]
}

// 模拟出入库记录
const inventoryRecords = computed(() => {
  if (!viewData.value.goodsId) return []
  
  const inRecords = warehouseStore.inboundRecords
    .filter(r => r.goodsId === viewData.value.goodsId)
    .map(r => ({ ...r, type: 'in' }))
  
  const outRecords = warehouseStore.outboundRecords
    .filter(r => r.goodsId === viewData.value.goodsId)
    .map(r => ({ ...r, type: 'out' }))
  
  return [...inRecords, ...outRecords]
    .sort((a, b) => new Date(b.createTime) - new Date(a.createTime))
    .slice(0, 10)
})

const filteredInventory = computed(() => {
  return warehouseStore.inventory.filter(item => {
    if (searchForm.goodsCode && !item.goodsCode.includes(searchForm.goodsCode)) return false
    if (searchForm.goodsName && !item.goodsName.includes(searchForm.goodsName)) return false
    if (searchForm.warehouseId && item.warehouseId !== searchForm.warehouseId) return false
    if (searchForm.locationCode && !item.locationCode.includes(searchForm.locationCode)) return false
    return true
  })
})

const paginatedInventory = computed(() => {
  const start = (pagination.page - 1) * pagination.pageSize
  return filteredInventory.value.slice(start, start + pagination.pageSize)
})

const totalQuantity = computed(() => {
  return filteredInventory.value.reduce((sum, item) => sum + item.quantity, 0)
})

const totalValue = computed(() => {
  return filteredInventory.value.reduce((sum, item) => {
    const goods = warehouseStore.goods.find(g => g.id === item.goodsId)
    return sum + (item.quantity * Number(goods?.costPrice || 0))
  }, 0)
})

const adjustedQuantity = computed(() => {
  const current = adjustForm.currentQuantity
  const adjust = adjustForm.adjustQuantity
  
  switch (adjustForm.adjustType) {
    case 'add':
      return current + adjust
    case 'reduce':
      return Math.max(0, current - adjust)
    case 'set':
      return adjust
    default:
      return current
  }
})

function getInventoryValue(row) {
  const goods = warehouseStore.goods.find(g => g.id === row.goodsId)
  return row.quantity * Number(goods?.costPrice || 0)
}

function handleSearch() {
  pagination.page = 1
}

function handleReset() {
  Object.assign(searchForm, {
    goodsCode: '',
    goodsName: '',
    warehouseId: '',
    locationCode: ''
  })
  pagination.page = 1
}

function handleExport() {
  ElMessage.success('导出功能开发中')
}

function handlePrint() {
  ElMessage.success('打印功能开发中')
}

function handleView(row) {
  viewData.value = { ...row }
  viewDialogVisible.value = true
}

function handleAdjust(row) {
  Object.assign(adjustForm, {
    id: row.id,
    goodsName: row.goodsName,
    currentQuantity: row.quantity,
    unit: row.unit,
    adjustType: 'add',
    adjustQuantity: 0,
    reason: ''
  })
  adjustDialogVisible.value = true
}

async function handleAdjustSubmit() {
  if (!adjustFormRef.value) return
  
  await adjustFormRef.value.validate(async (valid) => {
    if (!valid) return
    
    try {
      // 调用接口调整库存
      await adjustInventory(adjustForm.id, {
        quantity: adjustedQuantity.value,
        reason: adjustForm.reason
      })
      
      ElMessage.success('库存调整成功')
      adjustDialogVisible.value = false
      // 重新加载数据
      await loadData()
    } catch (e) {
      console.error('库存调整失败', e)
      ElMessage.error('库存调整失败')
    }
  })
}
</script>

<style scoped>
.inventory-list-container {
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

.pagination-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}
</style>
