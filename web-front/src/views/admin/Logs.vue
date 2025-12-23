<template>
  <div class="logs-page">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>操作日志</span>
        </div>
      </template>
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="操作类型">
          <el-select v-model="searchForm.type" placeholder="请选择操作类型" clearable style="width: 150px">
            <el-option label="全部" value="" />
            <el-option label="登录" value="登录" />
            <el-option label="入库" value="入库" />
            <el-option label="出库" value="出库" />
            <el-option label="审核" value="审核" />
            <el-option label="配置" value="配置" />
          </el-select>
        </el-form-item>
        <el-form-item label="操作人">
          <el-input v-model="searchForm.operator" placeholder="请输入操作人" clearable />
        </el-form-item>
        <el-form-item label="操作时间">
          <el-date-picker
            v-model="searchForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            style="width: 240px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>

      <el-table :data="tableData" style="width: 100%" v-loading="loading">
        <el-table-column prop="id" label="日志ID" width="100" />
        <el-table-column prop="type" label="操作类型" width="120">
          <template #default="scope">
            <el-tag :type="getTagType(scope.row.type)">
              {{ scope.row.type }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="operator" label="操作人" width="120" />
        <el-table-column prop="description" label="操作描述" />
        <el-table-column prop="ip" label="IP地址" width="140" />
        <el-table-column prop="time" label="操作时间" width="180" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="scope.row.status === '成功' ? 'success' : 'danger'">
              {{ scope.row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="scope">
            <el-button type="primary" link size="small" @click="handleViewDetail(scope.row)">详情</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'

const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const searchForm = reactive({
  type: '',
  operator: '',
  dateRange: []
})

const tableData = ref([
  {
    id: 'LOG001',
    type: '登录',
    operator: 'admin',
    description: '用户登录系统',
    ip: '192.168.1.100',
    time: '2025-01-15 10:30:00',
    status: '成功'
  },
  {
    id: 'LOG002',
    type: '入库',
    operator: 'operator1',
    description: '商品A入库，数量：100',
    ip: '192.168.1.101',
    time: '2025-01-15 10:25:00',
    status: '成功'
  },
  {
    id: 'LOG003',
    type: '审核',
    operator: 'admin',
    description: '审核通过单据DOC001',
    ip: '192.168.1.100',
    time: '2025-01-15 09:20:00',
    status: '成功'
  },
  {
    id: 'LOG004',
    type: '出库',
    operator: 'operator2',
    description: '商品B出库申请，数量：50',
    ip: '192.168.1.102',
    time: '2025-01-15 08:15:00',
    status: '成功'
  }
])

onMounted(() => {
  total.value = tableData.value.length
})

const getTagType = (type) => {
  const typeMap = {
    登录: 'primary',
    入库: 'success',
    出库: 'warning',
    审核: 'info',
    配置: 'danger'
  }
  return typeMap[type] || ''
}

const handleSearch = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    ElMessage.success('查询完成')
  }, 500)
}

const handleReset = () => {
  searchForm.type = ''
  searchForm.operator = ''
  searchForm.dateRange = []
  handleSearch()
}

const handleViewDetail = (row) => {
  ElMessage.info(`查看日志${row.id}的详细信息`)
}

const handleSizeChange = (val) => {
  pageSize.value = val
  handleSearch()
}

const handleCurrentChange = (val) => {
  currentPage.value = val
  handleSearch()
}
</script>

<style scoped>
.logs-page {
  padding: 0;
}

.card-header {
  font-weight: 500;
  color: #303133;
}

.search-form {
  margin-bottom: 20px;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>

