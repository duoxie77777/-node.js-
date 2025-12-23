<template>
  <div class="check-container">
    <!-- 盘点任务 -->
    <el-card class="task-card" shadow="never">
      <template #header>
        <div class="card-header">
          <span>库存盘点</span>
          <el-button type="primary" @click="handleCreateTask">
            <el-icon><Plus /></el-icon>新建盘点任务
          </el-button>
        </div>
      </template>

      <!-- 盘点统计 -->
      <el-row :gutter="20" class="check-stats">
        <el-col :xs="12" :sm="6">
          <div class="stat-item">
            <p class="stat-value">{{ checkTasks.length }}</p>
            <p class="stat-label">盘点任务</p>
          </div>
        </el-col>
        <el-col :xs="12" :sm="6">
          <div class="stat-item">
            <p class="stat-value">{{ pendingCount }}</p>
            <p class="stat-label">待盘点</p>
          </div>
        </el-col>
        <el-col :xs="12" :sm="6">
          <div class="stat-item">
            <p class="stat-value">{{ checkingCount }}</p>
            <p class="stat-label">盘点中</p>
          </div>
        </el-col>
        <el-col :xs="12" :sm="6">
          <div class="stat-item">
            <p class="stat-value">{{ completedCount }}</p>
            <p class="stat-label">已完成</p>
          </div>
        </el-col>
      </el-row>

      <el-table :data="checkTasks" stripe border v-loading="loading">
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column prop="taskNo" label="任务编号" width="150" />
        <el-table-column prop="warehouseName" label="盘点仓库" width="120" />
        <el-table-column prop="scope" label="盘点范围" min-width="150" />
        <el-table-column prop="itemCount" label="盘点货物数" width="100" align="center" />
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">{{ getStatusText(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="creator" label="创建人" width="100" />
        <el-table-column prop="createTime" label="创建时间" width="160" />
        <el-table-column label="操作" width="200" fixed="right" align="center">
          <template #default="{ row }">
            <el-button v-if="row.status === 0" type="primary" link size="small" @click="handleStartCheck(row)">
              <el-icon><VideoPlay /></el-icon>开始盘点
            </el-button>
            <el-button v-if="row.status === 1" type="success" link size="small" @click="handleContinueCheck(row)">
              <el-icon><Edit /></el-icon>继续盘点
            </el-button>
            <el-button type="info" link size="small" @click="handleViewTask(row)">
              <el-icon><View /></el-icon>查看
            </el-button>
            <el-button v-if="row.status !== 2" type="danger" link size="small" @click="handleDeleteTask(row)">
              <el-icon><Delete /></el-icon>删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 新建盘点任务对话框 -->
    <el-dialog
      v-model="createDialogVisible"
      title="新建盘点任务"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="createFormRef"
        :model="createForm"
        :rules="createRules"
        label-width="100px"
      >
        <el-form-item label="盘点仓库" prop="warehouseId">
          <el-select v-model="createForm.warehouseId" placeholder="请选择仓库" style="width: 100%;">
            <el-option
              v-for="item in warehouseStore.warehouses"
              :key="item.id"
              :label="item.warehouseName"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="盘点范围" prop="scopeType">
          <el-radio-group v-model="createForm.scopeType">
            <el-radio label="all">全部货物</el-radio>
            <el-radio label="category">按分类</el-radio>
            <el-radio label="location">按库位</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item v-if="createForm.scopeType === 'category'" label="选择分类" prop="categoryIds">
          <el-select v-model="createForm.categoryIds" multiple placeholder="请选择分类" style="width: 100%;">
            <el-option
              v-for="item in warehouseStore.categories"
              :key="item.id"
              :label="item.categoryName"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item v-if="createForm.scopeType === 'location'" label="选择库位" prop="locationIds">
          <el-select v-model="createForm.locationIds" multiple placeholder="请选择库位" style="width: 100%;">
            <el-option
              v-for="item in filteredLocations"
              :key="item.id"
              :label="item.locationCode + ' - ' + item.locationName"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="createForm.remark" type="textarea" :rows="3" placeholder="请输入备注" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="createDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleCreateSubmit">创建</el-button>
      </template>
    </el-dialog>

    <!-- 盘点操作对话框 -->
    <el-dialog
      v-model="checkDialogVisible"
      title="库存盘点"
      width="900px"
      :close-on-click-modal="false"
    >
      <div class="check-header">
        <el-descriptions :column="4" border size="small">
          <el-descriptions-item label="任务编号">{{ currentTask.taskNo }}</el-descriptions-item>
          <el-descriptions-item label="盘点仓库">{{ currentTask.warehouseName }}</el-descriptions-item>
          <el-descriptions-item label="盘点范围">{{ currentTask.scope }}</el-descriptions-item>
          <el-descriptions-item label="进度">
            <el-progress :percentage="checkProgress" :stroke-width="10" />
          </el-descriptions-item>
        </el-descriptions>
      </div>

      <el-table :data="checkItems" stripe border max-height="400">
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column prop="goodsCode" label="货物编码" width="100" />
        <el-table-column prop="goodsName" label="货物名称" min-width="150" />
        <el-table-column prop="locationCode" label="库位" width="100" />
        <el-table-column prop="systemQuantity" label="系统库存" width="90" align="center" />
        <el-table-column label="实际库存" width="120" align="center">
          <template #default="{ row }">
            <el-input-number
              v-model="row.actualQuantity"
              :min="0"
              size="small"
              controls-position="right"
            />
          </template>
        </el-table-column>
        <el-table-column label="差异" width="80" align="center">
          <template #default="{ row }">
            <span :class="getDiffClass(row)">
              {{ row.actualQuantity !== null ? row.actualQuantity - row.systemQuantity : '-' }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="unit" label="单位" width="60" align="center" />
        <el-table-column label="盘点状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag v-if="row.actualQuantity !== null" type="success">已盘点</el-tag>
            <el-tag v-else type="info">未盘点</el-tag>
          </template>
        </el-table-column>
      </el-table>

      <template #footer>
        <el-button @click="checkDialogVisible = false">取消</el-button>
        <el-button type="warning" @click="handleSaveCheck">保存进度</el-button>
        <el-button type="primary" @click="handleCompleteCheck">完成盘点</el-button>
      </template>
    </el-dialog>

    <!-- 查看盘点结果对话框 -->
    <el-dialog v-model="viewDialogVisible" title="盘点结果" width="900px">
      <el-descriptions :column="3" border>
        <el-descriptions-item label="任务编号">{{ viewTask.taskNo }}</el-descriptions-item>
        <el-descriptions-item label="盘点仓库">{{ viewTask.warehouseName }}</el-descriptions-item>
        <el-descriptions-item label="盘点范围">{{ viewTask.scope }}</el-descriptions-item>
        <el-descriptions-item label="盘点货物数">{{ viewTask.itemCount }}</el-descriptions-item>
        <el-descriptions-item label="差异数量">
          <el-tag :type="viewTask.diffCount > 0 ? 'danger' : 'success'">
            {{ viewTask.diffCount }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusType(viewTask.status)">{{ getStatusText(viewTask.status) }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="创建人">{{ viewTask.creator }}</el-descriptions-item>
        <el-descriptions-item label="创建时间" :span="2">{{ viewTask.createTime }}</el-descriptions-item>
      </el-descriptions>

      <el-divider content-position="left">盘点明细</el-divider>
      <el-table :data="viewTask.items || []" stripe border size="small" max-height="300">
        <el-table-column prop="goodsCode" label="货物编码" width="100" />
        <el-table-column prop="goodsName" label="货物名称" min-width="150" />
        <el-table-column prop="systemQuantity" label="系统库存" width="90" align="center" />
        <el-table-column prop="actualQuantity" label="实际库存" width="90" align="center" />
        <el-table-column label="差异" width="80" align="center">
          <template #default="{ row }">
            <span :class="getDiffClass(row)">{{ row.actualQuantity - row.systemQuantity }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="unit" label="单位" width="60" align="center" />
      </el-table>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useWarehouseStore } from '@/stores/warehouse'
import { ElMessage, ElMessageBox } from 'element-plus'

const warehouseStore = useWarehouseStore()
const loading = ref(false)

async function loadData() {
  loading.value = true
  try {
    await Promise.all([
      warehouseStore.fetchWarehouses(),
      warehouseStore.fetchLocations(),
      warehouseStore.fetchCategories(),
      warehouseStore.fetchInventory()
    ])
  } catch (e) {
    console.error('加载数据失败', e)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadData()
})

const createDialogVisible = ref(false)
const checkDialogVisible = ref(false)
const viewDialogVisible = ref(false)
const createFormRef = ref(null)

const currentTask = ref({})
const viewTask = ref({})
const checkItems = ref([])

const createForm = reactive({
  warehouseId: '',
  scopeType: 'all',
  categoryIds: [],
  locationIds: [],
  remark: ''
})

const createRules = {
  warehouseId: [{ required: true, message: '请选择盘点仓库', trigger: 'change' }],
  scopeType: [{ required: true, message: '请选择盘点范围', trigger: 'change' }]
}

// 模拟盘点任务数据
const checkTasks = ref([
  { id: 1, taskNo: 'CK202512230001', warehouseId: 1, warehouseName: '主仓库', scope: '全部货物', itemCount: 6, status: 2, diffCount: 1, creator: '张三', createTime: '2025-12-20 10:00:00', items: [] },
  { id: 2, taskNo: 'CK202512230002', warehouseId: 1, warehouseName: '主仓库', scope: 'A区库位', itemCount: 3, status: 1, diffCount: 0, creator: '李四', createTime: '2025-12-22 14:30:00', items: [] },
  { id: 3, taskNo: 'CK202512230003', warehouseId: 2, warehouseName: '分仓库A', scope: '电子产品分类', itemCount: 2, status: 0, diffCount: 0, creator: '王五', createTime: '2025-12-23 09:00:00', items: [] }
])

const filteredLocations = computed(() => {
  if (!createForm.warehouseId) return []
  return warehouseStore.locations.filter(l => l.warehouseId === createForm.warehouseId)
})

const pendingCount = computed(() => checkTasks.value.filter(t => t.status === 0).length)
const checkingCount = computed(() => checkTasks.value.filter(t => t.status === 1).length)
const completedCount = computed(() => checkTasks.value.filter(t => t.status === 2).length)

const checkProgress = computed(() => {
  if (checkItems.value.length === 0) return 0
  const checked = checkItems.value.filter(item => item.actualQuantity !== null).length
  return Math.round(checked / checkItems.value.length * 100)
})

function getStatusType(status) {
  const types = { 0: 'info', 1: 'warning', 2: 'success' }
  return types[status] || 'info'
}

function getStatusText(status) {
  const texts = { 0: '待盘点', 1: '盘点中', 2: '已完成' }
  return texts[status] || '未知'
}

function getDiffClass(row) {
  if (row.actualQuantity === null) return ''
  const diff = row.actualQuantity - row.systemQuantity
  if (diff > 0) return 'diff-positive'
  if (diff < 0) return 'diff-negative'
  return 'diff-zero'
}

function handleCreateTask() {
  Object.assign(createForm, {
    warehouseId: '',
    scopeType: 'all',
    categoryIds: [],
    locationIds: [],
    remark: ''
  })
  createDialogVisible.value = true
}

async function handleCreateSubmit() {
  if (!createFormRef.value) return
  
  await createFormRef.value.validate((valid) => {
    if (!valid) return
    
    const warehouse = warehouseStore.warehouses.find(w => w.id === createForm.warehouseId)
    const id = checkTasks.value.length + 1
    const taskNo = `CK${new Date().toISOString().slice(0, 10).replace(/-/g, '')}${String(id).padStart(4, '0')}`
    
    let scope = '全部货物'
    if (createForm.scopeType === 'category') {
      scope = '指定分类'
    } else if (createForm.scopeType === 'location') {
      scope = '指定库位'
    }
    
    checkTasks.value.unshift({
      id,
      taskNo,
      warehouseId: createForm.warehouseId,
      warehouseName: warehouse?.warehouseName || '',
      scope,
      itemCount: Math.floor(Math.random() * 10) + 1,
      status: 0,
      diffCount: 0,
      creator: '当前用户',
      createTime: new Date().toLocaleString(),
      items: []
    })
    
    ElMessage.success('盘点任务创建成功')
    createDialogVisible.value = false
  })
}

function handleStartCheck(row) {
  currentTask.value = { ...row }
  currentTask.value.status = 1
  
  // 生成盘点项
  const inventory = warehouseStore.inventory.filter(i => i.warehouseId === row.warehouseId)
  checkItems.value = inventory.map(item => ({
    ...item,
    systemQuantity: item.quantity,
    actualQuantity: null
  }))
  
  checkDialogVisible.value = true
}

function handleContinueCheck(row) {
  currentTask.value = { ...row }
  
  const inventory = warehouseStore.inventory.filter(i => i.warehouseId === row.warehouseId)
  checkItems.value = inventory.map(item => ({
    ...item,
    systemQuantity: item.quantity,
    actualQuantity: null
  }))
  
  checkDialogVisible.value = true
}

function handleViewTask(row) {
  viewTask.value = { ...row }
  
  // 模拟盘点明细
  const inventory = warehouseStore.inventory.filter(i => i.warehouseId === row.warehouseId)
  viewTask.value.items = inventory.map(item => ({
    ...item,
    systemQuantity: item.quantity,
    actualQuantity: item.quantity + Math.floor(Math.random() * 5) - 2
  }))
  
  viewDialogVisible.value = true
}

function handleDeleteTask(row) {
  ElMessageBox.confirm(`确定要删除盘点任务"${row.taskNo}"吗？`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    const index = checkTasks.value.findIndex(t => t.id === row.id)
    if (index !== -1) {
      checkTasks.value.splice(index, 1)
    }
    ElMessage.success('删除成功')
  }).catch(() => {})
}

function handleSaveCheck() {
  // 更新任务状态
  const task = checkTasks.value.find(t => t.id === currentTask.value.id)
  if (task) {
    task.status = 1
  }
  ElMessage.success('进度已保存')
}

function handleCompleteCheck() {
  const unchecked = checkItems.value.filter(item => item.actualQuantity === null)
  if (unchecked.length > 0) {
    ElMessage.warning(`还有 ${unchecked.length} 项未盘点`)
    return
  }
  
  // 计算差异
  const diffCount = checkItems.value.filter(item => item.actualQuantity !== item.systemQuantity).length
  
  // 更新任务状态
  const task = checkTasks.value.find(t => t.id === currentTask.value.id)
  if (task) {
    task.status = 2
    task.diffCount = diffCount
    task.items = [...checkItems.value]
  }
  
  ElMessage.success('盘点完成')
  checkDialogVisible.value = false
}
</script>

<style scoped>
.check-container {
  display: flex;
  flex-direction: column;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.check-stats {
  margin-bottom: 20px;
}

.stat-item {
  text-align: center;
  padding: 20px;
  background-color: #f5f7fa;
  border-radius: 8px;
  margin-bottom: 10px;
}

.stat-value {
  font-size: 32px;
  font-weight: bold;
  color: #409EFF;
  margin: 0;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin: 8px 0 0;
}

.check-header {
  margin-bottom: 20px;
}

.diff-positive {
  color: #67C23A;
  font-weight: bold;
}

.diff-negative {
  color: #F56C6C;
  font-weight: bold;
}

.diff-zero {
  color: #909399;
}
</style>
