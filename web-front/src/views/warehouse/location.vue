<template>
  <div class="location-container">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <div class="header-left">
            <span>库位管理</span>
            <el-select v-model="selectedWarehouse" placeholder="选择仓库筛选" clearable style="width: 200px; margin-left: 20px;">
              <el-option
                v-for="item in warehouseStore.warehouses"
                :key="item.id"
                :label="item.warehouseName"
                :value="item.id"
              />
            </el-select>
          </div>
          <el-button type="primary" @click="handleAdd">
            <el-icon><Plus /></el-icon>新增库位
          </el-button>
        </div>
      </template>

      <el-table :data="filteredLocations" stripe border v-loading="loading">
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column label="所属仓库" width="120">
          <template #default="{ row }">
            {{ getWarehouseName(row.warehouseId) }}
          </template>
        </el-table-column>
        <el-table-column prop="locationCode" label="库位编码" width="100" />
        <el-table-column prop="locationName" label="库位名称" width="150" />
        <el-table-column label="位置" width="150">
          <template #default="{ row }">
            {{ getLocationPosition(row) }}
          </template>
        </el-table-column>
        <el-table-column label="容量" width="100" align="center">
          <template #default="{ row }">
            {{ row.capacity || '未设置' }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="80" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'danger'">
              {{ row.status === 1 ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="创建时间" width="160">
          <template #default="{ row }">
            {{ formatTime(row.createTime) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right" align="center">
          <template #default="{ row }">
            <el-button type="warning" link size="small" @click="handleEdit(row)">
              <el-icon><Edit /></el-icon>编辑
            </el-button>
            <el-button type="danger" link size="small" @click="handleDelete(row)">
              <el-icon><Delete /></el-icon>删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 新增/编辑对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="100px"
      >
        <el-form-item label="所属仓库" prop="warehouseId">
          <el-select v-model="formData.warehouseId" placeholder="请选择仓库" style="width: 100%;">
            <el-option
              v-for="item in warehouseStore.warehouses"
              :key="item.id"
              :label="item.warehouseName"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="库位编码" prop="locationCode">
          <el-input v-model="formData.locationCode" placeholder="请输入库位编码，如A-01-01" />
        </el-form-item>
        <el-form-item label="库位名称" prop="locationName">
          <el-input v-model="formData.locationName" placeholder="请输入库位名称" />
        </el-form-item>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="区域" prop="area">
              <el-input v-model="formData.area" placeholder="如A区" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="排" prop="rowNum">
              <el-input v-model="formData.rowNum" placeholder="如01" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="列" prop="columnNum">
              <el-input v-model="formData.columnNum" placeholder="如01" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="层" prop="layerNum">
              <el-input v-model="formData.layerNum" placeholder="如01" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="容量">
              <el-input-number v-model="formData.capacity" :min="0" style="width: 100%;" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="状态">
          <el-radio-group v-model="formData.status">
            <el-radio :label="1">启用</el-radio>
            <el-radio :label="0">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="formData.remark" type="textarea" :rows="2" placeholder="请输入备注" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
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
      warehouseStore.fetchLocations()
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

const selectedWarehouse = ref('')
const dialogVisible = ref(false)
const dialogTitle = ref('新增库位')
const formRef = ref(null)

const formData = reactive({
  id: null,
  warehouseId: '',
  locationCode: '',
  locationName: '',
  area: '',
  rowNum: '',
  columnNum: '',
  layerNum: '',
  capacity: 0,
  status: 1,
  remark: ''
})

const formRules = {
  warehouseId: [{ required: true, message: '请选择所属仓库', trigger: 'change' }],
  locationCode: [{ required: true, message: '请输入库位编码', trigger: 'blur' }],
  locationName: [{ required: true, message: '请输入库位名称', trigger: 'blur' }]
}

const filteredLocations = computed(() => {
  if (!selectedWarehouse.value) return warehouseStore.locations
  return warehouseStore.locations.filter(l => l.warehouseId === selectedWarehouse.value)
})

function getWarehouseName(warehouseId) {
  const warehouse = warehouseStore.warehouses.find(w => w.id === warehouseId)
  return warehouse?.warehouseName || '-'
}

function getLocationPosition(row) {
  const parts = []
  if (row.area) parts.push(row.area)
  if (row.rowNum) parts.push(`${row.rowNum}排`)
  if (row.columnNum) parts.push(`${row.columnNum}列`)
  if (row.layerNum) parts.push(`${row.layerNum}层`)
  return parts.length > 0 ? parts.join('-') : '-'
}

function formatTime(time) {
  if (!time) return '-'
  return new Date(time).toLocaleString()
}

function handleAdd() {
  dialogTitle.value = '新增库位'
  Object.assign(formData, {
    id: null,
    warehouseId: selectedWarehouse.value || '',
    locationCode: '',
    locationName: '',
    area: '',
    rowNum: '',
    columnNum: '',
    layerNum: '',
    capacity: 0,
    status: 1,
    remark: ''
  })
  dialogVisible.value = true
}

function handleEdit(row) {
  dialogTitle.value = '编辑库位'
  Object.assign(formData, {
    id: row.id,
    warehouseId: row.warehouseId,
    locationCode: row.locationCode,
    locationName: row.locationName,
    area: row.area || '',
    rowNum: row.rowNum || '',
    columnNum: row.columnNum || '',
    layerNum: row.layerNum || '',
    capacity: row.capacity || 0,
    status: row.status,
    remark: row.remark || ''
  })
  dialogVisible.value = true
}

async function handleDelete(row) {
  try {
    await ElMessageBox.confirm(`确定要删除库位"${row.locationCode}"吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await warehouseStore.deleteLocation(row.id)
    ElMessage.success('删除成功')
    loadData()
  } catch (e) {
    if (e !== 'cancel') console.error(e)
  }
}

async function handleSubmit() {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    
    try {
      if (formData.id) {
        await warehouseStore.updateLocation({ ...formData })
        ElMessage.success('修改成功')
      } else {
        await warehouseStore.addLocation({ ...formData })
        ElMessage.success('新增成功')
      }
      dialogVisible.value = false
      loadData()
    } catch (e) {
      ElMessage.error('操作失败')
    }
  })
}
</script>

<style scoped>
.location-container {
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
}

.capacity-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.capacity-text {
  font-size: 12px;
  color: #909399;
  text-align: right;
}
</style>
