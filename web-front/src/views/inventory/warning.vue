<template>
  <div class="warning-container">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <el-icon class="warning-icon"><Warning /></el-icon>
            <span>库存预警列表</span>
            <el-tag type="danger" size="large">{{ warningList.length }} 条预警</el-tag>
          </div>
          <div class="header-actions">
            <el-button type="primary" @click="handleBatchPurchase">
              <el-icon><ShoppingCart /></el-icon>批量采购
            </el-button>
            <el-button type="success" @click="handleExport">
              <el-icon><Download /></el-icon>导出
            </el-button>
          </div>
        </div>
      </template>

      <!-- 预警统计 -->
      <el-row :gutter="20" class="warning-stats">
        <el-col :xs="24" :sm="8">
          <div class="stat-item danger">
            <el-icon><WarningFilled /></el-icon>
            <div class="stat-info">
              <p class="stat-value">{{ criticalCount }}</p>
              <p class="stat-label">严重不足（≤50%预警值）</p>
            </div>
          </div>
        </el-col>
        <el-col :xs="24" :sm="8">
          <div class="stat-item warning">
            <el-icon><Warning /></el-icon>
            <div class="stat-info">
              <p class="stat-value">{{ lowCount }}</p>
              <p class="stat-label">库存偏低（50%-100%预警值）</p>
            </div>
          </div>
        </el-col>
        <el-col :xs="24" :sm="8">
          <div class="stat-item info">
            <el-icon><InfoFilled /></el-icon>
            <div class="stat-info">
              <p class="stat-value">{{ warningList.length }}</p>
              <p class="stat-label">预警总数</p>
            </div>
          </div>
        </el-col>
      </el-row>

      <el-table :data="warningList" stripe border @selection-change="handleSelectionChange" v-loading="loading">
        <el-table-column type="selection" width="50" align="center" />
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column prop="goodsCode" label="货物编码" width="100" />
        <el-table-column prop="goodsName" label="货物名称" min-width="150" show-overflow-tooltip />
        <el-table-column prop="warehouseName" label="所属仓库" width="120" />
        <el-table-column prop="locationCode" label="库位" width="100" />
        <el-table-column label="当前库存" width="100" align="center">
          <template #default="{ row }">
            <el-tag type="danger" effect="dark">{{ row.quantity }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="warningQuantity" label="预警值" width="80" align="center" />
        <el-table-column label="缺口数量" width="100" align="center">
          <template #default="{ row }">
            <span class="shortage">{{ row.warningQuantity - row.quantity }}</span>
          </template>
        </el-table-column>
        <el-table-column label="预警级别" width="100" align="center">
          <template #default="{ row }">
            <el-tag v-if="row.quantity <= row.warningQuantity * 0.5" type="danger" effect="dark">
              严重
            </el-tag>
            <el-tag v-else type="warning" effect="dark">
              警告
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="unit" label="单位" width="60" align="center" />
        <el-table-column prop="lastUpdateTime" label="最后更新" width="110" />
        <el-table-column label="操作" width="180" fixed="right" align="center">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handlePurchase(row)">
              <el-icon><ShoppingCart /></el-icon>采购
            </el-button>
            <el-button type="success" link size="small" @click="handleInbound(row)">
              <el-icon><Download /></el-icon>入库
            </el-button>
            <el-button type="warning" link size="small" @click="handleAdjustWarning(row)">
              <el-icon><Edit /></el-icon>调整预警
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 采购建议对话框 -->
    <el-dialog v-model="purchaseDialogVisible" title="采购建议" width="600px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="货物名称">{{ purchaseData.goodsName }}</el-descriptions-item>
        <el-descriptions-item label="货物编码">{{ purchaseData.goodsCode }}</el-descriptions-item>
        <el-descriptions-item label="当前库存">{{ purchaseData.quantity }} {{ purchaseData.unit }}</el-descriptions-item>
        <el-descriptions-item label="预警值">{{ purchaseData.warningQuantity }} {{ purchaseData.unit }}</el-descriptions-item>
        <el-descriptions-item label="缺口数量">
          <span class="shortage">{{ purchaseData.warningQuantity - purchaseData.quantity }} {{ purchaseData.unit }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="建议采购">
          <el-tag type="primary" size="large">{{ suggestedPurchase }} {{ purchaseData.unit }}</el-tag>
        </el-descriptions-item>
      </el-descriptions>
      
      <el-divider content-position="left">供应商信息</el-divider>
      <el-table :data="supplierList" stripe size="small">
        <el-table-column prop="name" label="供应商名称" />
        <el-table-column prop="contact" label="联系人" width="100" />
        <el-table-column prop="phone" label="联系电话" width="130" />
        <el-table-column label="操作" width="100" align="center">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleContactSupplier(row)">
              联系
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <template #footer>
        <el-button @click="purchaseDialogVisible = false">关闭</el-button>
        <el-button type="primary" @click="handleCreatePurchaseOrder">创建采购单</el-button>
      </template>
    </el-dialog>

    <!-- 调整预警值对话框 -->
    <el-dialog
      v-model="adjustDialogVisible"
      title="调整预警值"
      width="400px"
      :close-on-click-modal="false"
    >
      <el-form :model="adjustForm" label-width="100px">
        <el-form-item label="货物名称">
          <el-input :value="adjustForm.goodsName" disabled />
        </el-form-item>
        <el-form-item label="当前预警值">
          <el-input :value="adjustForm.currentWarning + ' ' + adjustForm.unit" disabled />
        </el-form-item>
        <el-form-item label="新预警值">
          <el-input-number v-model="adjustForm.newWarning" :min="0" style="width: 100%;" />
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
import { useRouter } from 'vue-router'
import { useWarehouseStore } from '@/stores/warehouse'
import { ElMessage } from 'element-plus'

const router = useRouter()
const warehouseStore = useWarehouseStore()
const loading = ref(false)

async function loadData() {
  loading.value = true
  try {
    // 先加载基础数据
    await Promise.all([
      warehouseStore.fetchGoods(),
      warehouseStore.fetchWarehouses(),
      warehouseStore.fetchLocations(),
      warehouseStore.fetchSuppliers()
    ])
    // 再加载预警数据
    await warehouseStore.fetchWarningInventory()
  } catch (e) {
    console.error('加载数据失败', e)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadData()
})

const selectedRows = ref([])
const purchaseDialogVisible = ref(false)
const adjustDialogVisible = ref(false)
const purchaseData = ref({})

const adjustForm = reactive({
  id: null,
  goodsName: '',
  currentWarning: 0,
  newWarning: 0,
  unit: ''
})

const warningList = computed(() => warehouseStore.warningInventory)
const supplierList = computed(() => warehouseStore.suppliers.slice(0, 3))

const criticalCount = computed(() => {
  return warningList.value.filter(item => item.quantity <= item.warningQuantity * 0.5).length
})

const lowCount = computed(() => {
  return warningList.value.filter(item => 
    item.quantity > item.warningQuantity * 0.5 && item.quantity <= item.warningQuantity
  ).length
})

const suggestedPurchase = computed(() => {
  if (!purchaseData.value.warningQuantity) return 0
  // 建议采购到预警值的2倍
  return Math.max(0, purchaseData.value.warningQuantity * 2 - purchaseData.value.quantity)
})

function handleSelectionChange(rows) {
  selectedRows.value = rows
}

function handlePurchase(row) {
  purchaseData.value = { ...row }
  purchaseDialogVisible.value = true
}

function handleBatchPurchase() {
  if (selectedRows.value.length === 0) {
    ElMessage.warning('请先选择要采购的货物')
    return
  }
  ElMessage.info('批量采购功能开发中')
}

function handleInbound(row) {
  router.push({
    path: '/inbound/create',
    query: { goodsId: row.goodsId }
  })
}

function handleAdjustWarning(row) {
  Object.assign(adjustForm, {
    id: row.id,
    goodsName: row.goodsName,
    currentWarning: row.warningQuantity,
    newWarning: row.warningQuantity,
    unit: row.unit
  })
  adjustDialogVisible.value = true
}

function handleAdjustSubmit() {
  const inventory = warehouseStore.inventory.find(i => i.id === adjustForm.id)
  if (inventory) {
    inventory.warningQuantity = adjustForm.newWarning
  }
  ElMessage.success('预警值调整成功')
  adjustDialogVisible.value = false
}

function handleExport() {
  ElMessage.success('导出功能开发中')
}

function handleContactSupplier(supplier) {
  ElMessage.info(`联系 ${supplier.contact}：${supplier.phone}`)
}

function handleCreatePurchaseOrder() {
  ElMessage.success('采购单创建功能开发中')
  purchaseDialogVisible.value = false
}
</script>

<style scoped>
.warning-container {
  display: flex;
  flex-direction: column;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.warning-icon {
  font-size: 24px;
  color: #F56C6C;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.warning-stats {
  margin-bottom: 20px;
}

.stat-item {
  display: flex;
  align-items: center;
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 10px;
}

.stat-item .el-icon {
  font-size: 40px;
  margin-right: 16px;
}

.stat-item.danger {
  background-color: #fef0f0;
  color: #F56C6C;
}

.stat-item.warning {
  background-color: #fdf6ec;
  color: #E6A23C;
}

.stat-item.info {
  background-color: #f4f4f5;
  color: #909399;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  margin: 0;
}

.stat-label {
  font-size: 13px;
  margin: 4px 0 0;
  opacity: 0.8;
}

.shortage {
  color: #F56C6C;
  font-weight: bold;
}
</style>
