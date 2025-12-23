<template>
  <div class="category-container">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span>货物分类管理</span>
          <el-button type="primary" @click="handleAdd(0)">
            <el-icon><Plus /></el-icon>新增分类
          </el-button>
        </div>
      </template>

      <el-table :data="categoryTree" row-key="id" border default-expand-all v-loading="loading">
        <el-table-column prop="categoryName" label="分类名称" min-width="200" />
        <el-table-column prop="categoryCode" label="分类编码" width="120" />
        <el-table-column prop="remark" label="描述" min-width="200" show-overflow-tooltip />
        <el-table-column prop="sort" label="排序" width="80" align="center" />
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-switch
              v-model="row.status"
              :active-value="1"
              :inactive-value="0"
              @change="handleStatusChange(row)"
            />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" align="center">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleAdd(row.id)">
              <el-icon><Plus /></el-icon>添加子分类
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
      width="500px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="100px"
      >
        <el-form-item label="上级分类">
          <el-tree-select
            v-model="formData.parentId"
            :data="parentOptions"
            :props="{ label: 'name', value: 'id' }"
            placeholder="请选择上级分类（留空为顶级分类）"
            check-strictly
            clearable
            style="width: 100%;"
          />
        </el-form-item>
        <el-form-item label="分类名称" prop="categoryName">
          <el-input v-model="formData.categoryName" placeholder="请输入分类名称" />
        </el-form-item>
        <el-form-item label="分类编码" prop="categoryCode">
          <el-input v-model="formData.categoryCode" placeholder="请输入分类编码" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="formData.remark" type="textarea" :rows="3" placeholder="请输入分类描述" />
        </el-form-item>
        <el-form-item label="排序" prop="sort">
          <el-input-number v-model="formData.sort" :min="0" :max="999" style="width: 100%;" />
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="formData.status">
            <el-radio :label="1">启用</el-radio>
            <el-radio :label="0">禁用</el-radio>
          </el-radio-group>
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
    await warehouseStore.fetchCategories()
  } catch (e) {
    console.error('加载分类失败', e)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadData()
})

const dialogVisible = ref(false)
const dialogTitle = ref('新增分类')
const formRef = ref(null)

const formData = reactive({
  id: null,
  parentId: 0,
  categoryName: '',
  categoryCode: '',
  remark: '',
  sort: 0,
  status: 1
})

const formRules = {
  categoryName: [{ required: true, message: '请输入分类名称', trigger: 'blur' }],
  categoryCode: [{ required: true, message: '请输入分类编码', trigger: 'blur' }]
}

// 构建分类树
const categoryTree = computed(() => {
  const buildTree = (parentId) => {
    return warehouseStore.categories
      .filter(item => item.parentId === parentId)
      .sort((a, b) => a.sort - b.sort)
      .map(item => ({
        ...item,
        children: buildTree(item.id)
      }))
      .map(item => {
        if (item.children.length === 0) {
          delete item.children
        }
        return item
      })
  }
  return buildTree(0)
})

// 上级分类选项
const parentOptions = computed(() => {
  const options = [{ id: 0, name: '顶级分类' }]
  warehouseStore.categories
    .filter(item => item.parentId === 0)
    .forEach(item => {
      options.push({ id: item.id, name: item.categoryName })
    })
  return options
})

function handleAdd(parentId) {
  dialogTitle.value = '新增分类'
  Object.assign(formData, {
    id: null,
    parentId: parentId,
    categoryName: '',
    categoryCode: '',
    remark: '',
    sort: 0,
    status: 1
  })
  dialogVisible.value = true
}

function handleEdit(row) {
  dialogTitle.value = '编辑分类'
  Object.assign(formData, { ...row })
  dialogVisible.value = true
}

async function handleDelete(row) {
  // 检查是否有子分类
  const hasChildren = warehouseStore.categories.some(item => item.parentId === row.id)
  if (hasChildren) {
    ElMessage.warning('该分类下存在子分类，无法删除')
    return
  }
  
  // 检查是否有关联货物
  const hasGoods = warehouseStore.goods.some(item => item.categoryId === row.id)
  if (hasGoods) {
    ElMessage.warning('该分类下存在货物，无法删除')
    return
  }
  
  try {
    await ElMessageBox.confirm(`确定要删除分类"${row.categoryName}"吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await warehouseStore.deleteCategory(row.id)
    ElMessage.success('删除成功')
    loadData()
  } catch (e) {
    if (e !== 'cancel') console.error(e)
  }
}

async function handleStatusChange(row) {
  try {
    await warehouseStore.updateCategory(row)
    ElMessage.success('状态修改成功')
  } catch (e) {
    ElMessage.error('状态修改失败')
  }
}

async function handleSubmit() {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    
    try {
      if (formData.id) {
        await warehouseStore.updateCategory({ ...formData })
        ElMessage.success('修改成功')
      } else {
        await warehouseStore.addCategory({ ...formData })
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
.category-container {
  display: flex;
  flex-direction: column;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
