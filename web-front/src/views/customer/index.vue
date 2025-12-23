<template>
  <div class="customer-container">
    <!-- 搜索区域 -->
    <el-card class="search-card" shadow="never">
      <el-form :model="searchForm" inline>
        <el-form-item label="客户名称">
          <el-input v-model="searchForm.name" placeholder="请输入客户名称" clearable />
        </el-form-item>
        <el-form-item label="客户类型">
          <el-select v-model="searchForm.type" placeholder="请选择类型" clearable>
            <el-option label="企业客户" value="enterprise" />
            <el-option label="个人客户" value="personal" />
          </el-select>
        </el-form-item>
        <el-form-item label="客户等级">
          <el-select v-model="searchForm.level" placeholder="请选择等级" clearable>
            <el-option label="VIP" value="vip" />
            <el-option label="普通" value="normal" />
          </el-select>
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
          <span>客户列表</span>
          <el-button type="primary" @click="handleAdd">
            <el-icon><Plus /></el-icon>新增客户
          </el-button>
        </div>
      </template>

      <el-table :data="filteredCustomers" stripe border v-loading="loading">
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column prop="customerCode" label="编码" width="100" />
        <el-table-column prop="customerName" label="客户名称" min-width="180" show-overflow-tooltip />
        <el-table-column label="类型" width="100">
          <template #default="{ row }">
            {{ getCustomerTypeText(row.customerType) }}
          </template>
        </el-table-column>
        <el-table-column label="等级" width="80" align="center">
          <template #default="{ row }">
            <el-tag :type="row.level === 'vip' ? 'warning' : 'info'">{{ getLevelText(row.level) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="contact" label="联系人" width="80" />
        <el-table-column prop="phone" label="联系电话" width="120" />
        <el-table-column prop="email" label="邮箱" width="180" show-overflow-tooltip />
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
        <el-table-column label="操作" width="180" fixed="right" align="center">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleView(row)">
              <el-icon><View /></el-icon>查看
            </el-button>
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
      width="700px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="100px"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="客户编码" prop="customerCode">
              <el-input v-model="formData.customerCode" placeholder="请输入客户编码" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="客户名称" prop="customerName">
              <el-input v-model="formData.customerName" placeholder="请输入客户名称" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="客户类型" prop="customerType">
              <el-select v-model="formData.customerType" placeholder="请选择类型" style="width: 100%;">
                <el-option label="企业客户" value="enterprise" />
                <el-option label="个人客户" value="personal" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="客户等级">
              <el-select v-model="formData.level" placeholder="请选择等级" style="width: 100%;">
                <el-option label="VIP" value="vip" />
                <el-option label="普通" value="normal" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="联系人" prop="contact">
              <el-input v-model="formData.contact" placeholder="请输入联系人" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="联系电话" prop="phone">
              <el-input v-model="formData.phone" placeholder="请输入联系电话" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="邮箱">
          <el-input v-model="formData.email" placeholder="请输入邮箱" />
        </el-form-item>
        <el-form-item label="地址">
          <el-input v-model="formData.address" placeholder="请输入地址" />
        </el-form-item>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="状态">
              <el-radio-group v-model="formData.status">
                <el-radio :label="1">启用</el-radio>
                <el-radio :label="0">禁用</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="备注">
          <el-input v-model="formData.remark" type="textarea" :rows="2" placeholder="请输入备注" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>

    <!-- 查看详情对话框 -->
    <el-dialog v-model="viewDialogVisible" title="客户详情" width="600px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="客户编码">{{ viewData.customerCode }}</el-descriptions-item>
        <el-descriptions-item label="客户名称">{{ viewData.customerName }}</el-descriptions-item>
        <el-descriptions-item label="客户类型">{{ getCustomerTypeText(viewData.customerType) }}</el-descriptions-item>
        <el-descriptions-item label="客户等级">
          <el-tag :type="viewData.level === 'vip' ? 'warning' : 'info'">{{ getLevelText(viewData.level) }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="联系人">{{ viewData.contact || '-' }}</el-descriptions-item>
        <el-descriptions-item label="联系电话">{{ viewData.phone || '-' }}</el-descriptions-item>
        <el-descriptions-item label="邮箱" :span="2">{{ viewData.email || '-' }}</el-descriptions-item>
        <el-descriptions-item label="地址" :span="2">{{ viewData.address || '-' }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="viewData.status === 1 ? 'success' : 'danger'">
            {{ viewData.status === 1 ? '启用' : '禁用' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ formatTime(viewData.createTime) }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ viewData.remark || '-' }}</el-descriptions-item>
      </el-descriptions>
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
    await warehouseStore.fetchCustomers()
  } catch (e) {
    console.error('加载客户失败', e)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadData()
})

const searchForm = reactive({
  name: '',
  type: '',
  level: ''
})

const dialogVisible = ref(false)
const viewDialogVisible = ref(false)
const dialogTitle = ref('新增客户')
const formRef = ref(null)
const viewData = ref({})

const formData = reactive({
  id: null,
  customerCode: '',
  customerName: '',
  customerType: 'enterprise',
  contact: '',
  phone: '',
  email: '',
  address: '',
  level: 'normal',
  status: 1,
  remark: ''
})

const formRules = {
  customerCode: [{ required: true, message: '请输入客户编码', trigger: 'blur' }],
  customerName: [{ required: true, message: '请输入客户名称', trigger: 'blur' }],
  customerType: [{ required: true, message: '请选择客户类型', trigger: 'change' }],
  contact: [{ required: true, message: '请输入联系人', trigger: 'blur' }],
  phone: [{ required: true, message: '请输入联系电话', trigger: 'blur' }]
}

const filteredCustomers = computed(() => {
  return warehouseStore.customers.filter(item => {
    if (searchForm.name && !item.customerName?.includes(searchForm.name)) return false
    if (searchForm.type && item.customerType !== searchForm.type) return false
    if (searchForm.level && item.level !== searchForm.level) return false
    return true
  })
})

function formatTime(time) {
  if (!time) return '-'
  return new Date(time).toLocaleString()
}

function getCustomerTypeText(type) {
  const map = { enterprise: '企业客户', personal: '个人客户' }
  return map[type] || type
}

function getLevelText(level) {
  const map = { vip: 'VIP', normal: '普通' }
  return map[level] || level
}

function handleSearch() {
  loadData()
}

function handleReset() {
  Object.assign(searchForm, { name: '', type: '', level: '' })
}

function handleAdd() {
  dialogTitle.value = '新增客户'
  Object.assign(formData, {
    id: null,
    customerCode: '',
    customerName: '',
    customerType: 'enterprise',
    contact: '',
    phone: '',
    email: '',
    address: '',
    level: 'normal',
    status: 1,
    remark: ''
  })
  dialogVisible.value = true
}

function handleView(row) {
  viewData.value = { ...row }
  viewDialogVisible.value = true
}

function handleEdit(row) {
  dialogTitle.value = '编辑客户'
  Object.assign(formData, {
    id: row.id,
    customerCode: row.customerCode,
    customerName: row.customerName,
    customerType: row.customerType || 'enterprise',
    contact: row.contact || '',
    phone: row.phone || '',
    email: row.email || '',
    address: row.address || '',
    level: row.level || 'normal',
    status: row.status,
    remark: row.remark || ''
  })
  dialogVisible.value = true
}

async function handleDelete(row) {
  try {
    await ElMessageBox.confirm(`确定要删除客户"${row.customerName}"吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await warehouseStore.deleteCustomer(row.id)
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
        await warehouseStore.updateCustomer({ ...formData })
        ElMessage.success('修改成功')
      } else {
        await warehouseStore.addCustomer({ ...formData })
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
.customer-container {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.search-card :deep(.el-card__body) {
  padding-bottom: 0;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
