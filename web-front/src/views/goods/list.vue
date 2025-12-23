<template>
  <div class="goods-list-container">
    <!-- 搜索区域 -->
    <el-card class="search-card" shadow="never">
      <el-form :model="searchForm" inline>
        <el-form-item label="关键词">
          <el-input v-model="searchForm.keyword" placeholder="编码/名称" clearable />
        </el-form-item>
        <el-form-item label="货物分类">
          <el-select v-model="searchForm.categoryId" placeholder="请选择分类" clearable>
            <el-option
              v-for="item in warehouseStore.categories"
              :key="item.id"
              :label="item.categoryName"
              :value="item.id"
            />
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

    <!-- 操作栏 -->
    <el-card class="table-card" shadow="never">
      <template #header>
        <div class="card-header">
          <span>货物列表</span>
          <div class="header-actions">
            <el-button type="primary" @click="handleAdd">
              <el-icon><Plus /></el-icon>新增货物
            </el-button>
            <el-button type="success" @click="handleExport">
              <el-icon><Download /></el-icon>导出
            </el-button>
            <el-button type="danger" :disabled="!selectedRows.length" @click="handleBatchDelete">
              <el-icon><Delete /></el-icon>批量删除
            </el-button>
          </div>
        </div>
      </template>

      <!-- 数据表格 -->
      <el-table
        :data="goodsList"
        stripe
        border
        v-loading="loading"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="50" align="center" />
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column prop="goodsCode" label="货物编码" width="120" />
        <el-table-column prop="goodsName" label="货物名称" min-width="150" show-overflow-tooltip />
        <el-table-column prop="brand" label="品牌" width="100" />
        <el-table-column prop="model" label="型号" width="100" show-overflow-tooltip />
        <el-table-column prop="unit" label="单位" width="60" align="center" />
        <el-table-column prop="costPrice" label="成本价" width="100" align="right">
          <template #default="{ row }">
            ¥{{ Number(row.costPrice || 0).toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="price" label="销售价" width="100" align="right">
          <template #default="{ row }">
            ¥{{ Number(row.price || 0).toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="80" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'danger'">
              {{ row.status === 1 ? '启用' : '禁用' }}
            </el-tag>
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

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          background
          @current-change="handlePageChange"
          @size-change="handlePageChange"
        />
      </div>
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
            <el-form-item label="货物编码" prop="goodsCode">
              <el-input v-model="formData.goodsCode" placeholder="请输入货物编码" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="货物名称" prop="goodsName">
              <el-input v-model="formData.goodsName" placeholder="请输入货物名称" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="货物分类" prop="categoryId">
              <el-select v-model="formData.categoryId" placeholder="请选择分类" style="width: 100%;">
                <el-option
                  v-for="item in warehouseStore.categories"
                  :key="item.id"
                  :label="item.categoryName"
                  :value="item.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="品牌" prop="brand">
              <el-input v-model="formData.brand" placeholder="请输入品牌" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="型号" prop="model">
              <el-input v-model="formData.model" placeholder="请输入型号" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="单位" prop="unit">
              <el-select v-model="formData.unit" placeholder="请选择单位" style="width: 100%;">
                <el-option label="台" value="台" />
                <el-option label="件" value="件" />
                <el-option label="个" value="个" />
                <el-option label="箱" value="箱" />
                <el-option label="盒" value="盒" />
                <el-option label="套" value="套" />
                <el-option label="支" value="支" />
                <el-option label="包" value="包" />
                <el-option label="瓶" value="瓶" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="成本价" prop="costPrice">
              <el-input-number v-model="formData.costPrice" :min="0" :precision="2" style="width: 100%;" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="销售价" prop="price">
              <el-input-number v-model="formData.price" :min="0" :precision="2" style="width: 100%;" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="最低库存" prop="minStock">
              <el-input-number v-model="formData.minStock" :min="0" style="width: 100%;" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="最高库存" prop="maxStock">
              <el-input-number v-model="formData.maxStock" :min="0" style="width: 100%;" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="formData.status">
            <el-radio :label="1">启用</el-radio>
            <el-radio :label="0">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input v-model="formData.description" type="textarea" placeholder="请输入描述" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>

    <!-- 查看详情对话框 -->
    <el-dialog v-model="viewDialogVisible" title="货物详情" width="600px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="货物编码">{{ viewData.goodsCode }}</el-descriptions-item>
        <el-descriptions-item label="货物名称">{{ viewData.goodsName }}</el-descriptions-item>
        <el-descriptions-item label="品牌">{{ viewData.brand }}</el-descriptions-item>
        <el-descriptions-item label="型号">{{ viewData.model }}</el-descriptions-item>
        <el-descriptions-item label="单位">{{ viewData.unit }}</el-descriptions-item>
        <el-descriptions-item label="成本价">¥{{ Number(viewData.costPrice || 0).toFixed(2) }}</el-descriptions-item>
        <el-descriptions-item label="销售价">¥{{ Number(viewData.price || 0).toFixed(2) }}</el-descriptions-item>
        <el-descriptions-item label="最低库存">{{ viewData.minStock }}</el-descriptions-item>
        <el-descriptions-item label="最高库存">{{ viewData.maxStock }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="viewData.status === 1 ? 'success' : 'danger'">
            {{ viewData.status === 1 ? '启用' : '禁用' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="描述" :span="2">{{ viewData.description }}</el-descriptions-item>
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
const searchForm = reactive({
  keyword: '',
  categoryId: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const selectedRows = ref([])
const dialogVisible = ref(false)
const viewDialogVisible = ref(false)
const dialogTitle = ref('新增货物')
const formRef = ref(null)
const viewData = ref({})

const formData = reactive({
  id: null,
  goodsCode: '',
  goodsName: '',
  categoryId: '',
  brand: '',
  model: '',
  unit: '',
  costPrice: 0,
  price: 0,
  minStock: 0,
  maxStock: 0,
  description: '',
  status: 1
})

const formRules = {
  goodsCode: [{ required: true, message: '请输入货物编码', trigger: 'blur' }],
  goodsName: [{ required: true, message: '请输入货物名称', trigger: 'blur' }],
  unit: [{ required: true, message: '请选择单位', trigger: 'change' }]
}

const goodsList = computed(() => warehouseStore.goods || [])

async function loadData() {
  loading.value = true
  try {
    const res = await warehouseStore.fetchGoods({
      page: pagination.page,
      pageSize: pagination.pageSize,
      keyword: searchForm.keyword,
      categoryId: searchForm.categoryId
    })
    pagination.total = res?.total || 0
  } catch (e) {
    console.error('加载货物列表失败', e)
  } finally {
    loading.value = false
  }
}

async function loadCategories() {
  try {
    await warehouseStore.fetchCategories()
  } catch (e) {
    console.error('加载分类失败', e)
  }
}

function handleSearch() {
  pagination.page = 1
  loadData()
}

function handleReset() {
  searchForm.keyword = ''
  searchForm.categoryId = ''
  pagination.page = 1
  loadData()
}

function handleSelectionChange(rows) {
  selectedRows.value = rows
}

function handlePageChange() {
  loadData()
}

function handleAdd() {
  dialogTitle.value = '新增货物'
  Object.assign(formData, {
    id: null,
    goodsCode: '',
    goodsName: '',
    categoryId: '',
    brand: '',
    model: '',
    unit: '',
    costPrice: 0,
    price: 0,
    minStock: 0,
    maxStock: 0,
    description: '',
    status: 1
  })
  dialogVisible.value = true
}

function handleView(row) {
  viewData.value = { ...row }
  viewDialogVisible.value = true
}

function handleEdit(row) {
  dialogTitle.value = '编辑货物'
  Object.assign(formData, { ...row })
  dialogVisible.value = true
}

async function handleDelete(row) {
  try {
    await ElMessageBox.confirm(`确定要删除货物"${row.goodsName}"吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await warehouseStore.deleteGoods(row.id)
    ElMessage.success('删除成功')
    loadData()
  } catch (e) {
    if (e !== 'cancel') console.error(e)
  }
}

async function handleBatchDelete() {
  try {
    await ElMessageBox.confirm(`确定要删除选中的${selectedRows.value.length}条记录吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    for (const row of selectedRows.value) {
      await warehouseStore.deleteGoods(row.id)
    }
    ElMessage.success('删除成功')
    selectedRows.value = []
    loadData()
  } catch (e) {
    if (e !== 'cancel') console.error(e)
  }
}

function handleExport() {
  ElMessage.success('导出功能开发中')
}

async function handleSubmit() {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    
    try {
      if (formData.id) {
        await warehouseStore.updateGoods(formData)
        ElMessage.success('修改成功')
      } else {
        await warehouseStore.addGoods(formData)
        ElMessage.success('新增成功')
      }
      dialogVisible.value = false
      loadData()
    } catch (e) {
      ElMessage.error('操作失败')
    }
  })
}

onMounted(() => {
  loadData()
  loadCategories()
})
</script>

<style scoped>
.goods-list-container {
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

.pagination-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}
</style>
