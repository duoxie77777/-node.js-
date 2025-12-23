<template>
  <div class="role-container">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span>角色管理</span>
          <el-button type="primary" @click="handleAdd">
            <el-icon><Plus /></el-icon>新增角色
          </el-button>
        </div>
      </template>

      <el-table :data="roles" stripe border v-loading="loading">
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column prop="code" label="角色编码" width="120" />
        <el-table-column prop="name" label="角色名称" width="120" />
        <el-table-column prop="description" label="描述" min-width="200" />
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
        <el-table-column label="操作" width="200" fixed="right" align="center">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handlePermission(row)">
              <el-icon><Setting /></el-icon>权限
            </el-button>
            <el-button type="warning" link size="small" @click="handleEdit(row)">
              <el-icon><Edit /></el-icon>编辑
            </el-button>
            <el-button type="danger" link size="small" @click="handleDelete(row)" :disabled="row.code === 'admin'">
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
        <el-form-item label="角色编码" prop="code">
          <el-input v-model="formData.code" placeholder="请输入角色编码" :disabled="!!formData.id" />
        </el-form-item>
        <el-form-item label="角色名称" prop="name">
          <el-input v-model="formData.name" placeholder="请输入角色名称" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="formData.description" type="textarea" :rows="3" placeholder="请输入角色描述" />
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
        <el-button type="primary" @click="handleSubmit" :loading="submitting">确定</el-button>
      </template>
    </el-dialog>

    <!-- 权限配置对话框 -->
    <el-dialog v-model="permissionDialogVisible" title="权限配置" width="600px" :close-on-click-modal="false">
      <div class="permission-header">
        <span class="permission-tip">角色：{{ currentRole.name }}</span>
        <el-checkbox v-model="checkAll" :indeterminate="isIndeterminate" @change="handleCheckAllChange">
          全选
        </el-checkbox>
      </div>
      <el-tree
        ref="treeRef"
        :data="permissionTree"
        show-checkbox
        node-key="id"
        default-expand-all
        :default-checked-keys="currentRole.permissions || []"
        :props="{ label: 'name', children: 'children' }"
        @check="handleTreeCheck"
      />
      <template #footer>
        <el-button @click="permissionDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handlePermissionSubmit" :loading="submitting">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import * as roleApi from '@/api/role'

const loading = ref(false)
const submitting = ref(false)
const dialogVisible = ref(false)
const permissionDialogVisible = ref(false)
const dialogTitle = ref('新增角色')
const formRef = ref(null)
const treeRef = ref(null)
const currentRole = ref({})
const checkAll = ref(false)
const isIndeterminate = ref(false)

const roles = ref([])

const formData = reactive({
  id: null,
  code: '',
  name: '',
  description: '',
  status: 1
})

const formRules = {
  code: [{ required: true, message: '请输入角色编码', trigger: 'blur' }],
  name: [{ required: true, message: '请输入角色名称', trigger: 'blur' }]
}

// 权限树结构 - 只显示一级菜单
const permissionTree = [
  {
    id: 1,
    name: '仪表盘',
    menuKey: 'dashboard',
    route: '/dashboard'
  },
  {
    id: 2,
    name: '货物管理',
    menuKey: 'goods',
    routes: ['/goods/list', '/goods/category']
  },
  {
    id: 3,
    name: '库存管理',
    menuKey: 'inventory',
    routes: ['/inventory/list', '/inventory/warning', '/inventory/check']
  },
  {
    id: 4,
    name: '入库管理',
    menuKey: 'inbound',
    routes: ['/inbound/create', '/inbound/list']
  },
  {
    id: 5,
    name: '出库管理',
    menuKey: 'outbound',
    routes: ['/outbound/create', '/outbound/list']
  },
  {
    id: 6,
    name: '仓库管理',
    menuKey: 'warehouse',
    routes: ['/warehouse/list', '/warehouse/location']
  },
  {
    id: 7,
    name: '供应商管理',
    menuKey: 'supplier',
    route: '/supplier'
  },
  {
    id: 8,
    name: '客户管理',
    menuKey: 'customer',
    route: '/customer'
  },
  {
    id: 9,
    name: '报表统计',
    menuKey: 'report',
    routes: ['/report/inbound', '/report/outbound', '/report/inventory']
  },
  {
    id: 10,
    name: '系统管理',
    menuKey: 'system',
    routes: ['/system/user', '/system/role']
  }
]

// 获取所有权限ID
function getAllPermissionIds() {
  return permissionTree.map(item => item.id)
}

const allPermissionIds = getAllPermissionIds()

async function loadData() {
  loading.value = true
  try {
    const res = await roleApi.getRoleList()
    roles.value = res || []
  } catch (e) {
    console.error('加载角色列表失败', e)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadData()
})

function formatTime(time) {
  if (!time) return '-'
  return new Date(time).toLocaleString()
}

function handleAdd() {
  dialogTitle.value = '新增角色'
  Object.assign(formData, {
    id: null,
    code: '',
    name: '',
    description: '',
    status: 1
  })
  dialogVisible.value = true
}

function handleEdit(row) {
  dialogTitle.value = '编辑角色'
  Object.assign(formData, {
    id: row.id,
    code: row.code,
    name: row.name,
    description: row.description,
    status: row.status
  })
  dialogVisible.value = true
}

function handlePermission(row) {
  currentRole.value = { ...row }
  permissionDialogVisible.value = true
  
  // 设置全选状态
  nextTick(() => {
    if (treeRef.value) {
      treeRef.value.setCheckedKeys(row.permissions || [])
      updateCheckAllStatus()
    }
  })
}

function handleTreeCheck() {
  updateCheckAllStatus()
}

function updateCheckAllStatus() {
  const checkedKeys = treeRef.value.getCheckedKeys()
  
  checkAll.value = checkedKeys.length === allPermissionIds.length
  isIndeterminate.value = checkedKeys.length > 0 && checkedKeys.length < allPermissionIds.length
}

function handleCheckAllChange(val) {
  if (val) {
    treeRef.value.setCheckedKeys(allPermissionIds)
  } else {
    treeRef.value.setCheckedKeys([])
  }
  isIndeterminate.value = false
}

async function handleDelete(row) {
  try {
    await ElMessageBox.confirm(`确定要删除角色"${row.name}"吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await roleApi.deleteRole(row.id)
    ElMessage.success('删除成功')
    loadData()
  } catch (e) {
    if (e !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

async function handleSubmit() {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    
    submitting.value = true
    try {
      if (formData.id) {
        const { id, ...updateData } = formData
        await roleApi.updateRole(id, updateData)
        ElMessage.success('修改成功')
      } else {
        await roleApi.createRole(formData)
        ElMessage.success('新增成功')
      }
      dialogVisible.value = false
      loadData()
    } catch (e) {
      ElMessage.error('操作失败')
    } finally {
      submitting.value = false
    }
  })
}

// 根据选中的权限ID生成菜单和路由
function generateMenusAndRoutes(checkedKeys) {
  const menus = []
  const routes = []
  
  permissionTree.forEach(item => {
    if (checkedKeys.includes(item.id)) {
      if (item.menuKey) {
        menus.push(item.menuKey)
      }
      if (item.route) {
        routes.push(item.route)
      }
      if (item.routes) {
        routes.push(...item.routes)
      }
    }
  })
  
  return { menus, routes }
}

async function handlePermissionSubmit() {
  const checkedKeys = treeRef.value.getCheckedKeys()
  const permissions = [...checkedKeys]
  const { menus, routes } = generateMenusAndRoutes(checkedKeys)
  
  submitting.value = true
  try {
    await roleApi.updateRolePermissions(currentRole.value.id, {
      permissions,
      menus,
      routes
    })
    ElMessage.success('权限配置成功')
    permissionDialogVisible.value = false
    loadData()
  } catch (e) {
    ElMessage.error('权限配置失败')
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.role-container {
  display: flex;
  flex-direction: column;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.permission-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #ebeef5;
}

.permission-tip {
  color: #606266;
  font-weight: 500;
}
</style>
