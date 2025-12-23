<template>
  <div class="approval-page">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>单据审核</span>
        </div>
      </template>
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="单据类型">
          <el-select v-model="searchForm.type" placeholder="请选择单据类型" clearable style="width: 150px">
            <el-option label="全部" value="" />
            <el-option label="入库" value="入库" />
            <el-option label="出库" value="出库" />
          </el-select>
        </el-form-item>
        <el-form-item label="审核状态">
          <el-select v-model="searchForm.status" placeholder="请选择审核状态" clearable style="width: 150px">
            <el-option label="全部" value="" />
            <el-option label="待审核" value="待审核" />
            <el-option label="已通过" value="已通过" />
            <el-option label="已拒绝" value="已拒绝" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>

      <el-table :data="tableData" style="width: 100%" v-loading="loading">
        <el-table-column prop="id" label="单据编号" width="120" />
        <el-table-column prop="type" label="单据类型" width="100">
          <template #default="scope">
            <el-tag :type="scope.row.type === '入库' ? 'success' : 'warning'">
              {{ scope.row.type }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="goodsName" label="货物名称" />
        <el-table-column prop="quantity" label="数量" width="100" />
        <el-table-column prop="unit" label="单位" width="80" />
        <el-table-column prop="applicant" label="申请人" width="100" />
        <el-table-column prop="applyTime" label="申请时间" width="180" />
        <el-table-column prop="status" label="审核状态" width="100">
          <template #default="scope">
            <el-tag
              :type="scope.row.status === '已通过' ? 'success' : scope.row.status === '已拒绝' ? 'danger' : 'warning'"
            >
              {{ scope.row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="scope">
            <el-button
              v-if="scope.row.status === '待审核'"
              type="success"
              size="small"
              @click="handleApprove(scope.row)"
            >
              通过
            </el-button>
            <el-button
              v-if="scope.row.status === '待审核'"
              type="danger"
              size="small"
              @click="handleReject(scope.row)"
            >
              拒绝
            </el-button>
            <el-button type="primary" link size="small" @click="handleViewDetail(scope.row)">
              详情
            </el-button>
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
import { ElMessage, ElMessageBox } from 'element-plus'

const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const searchForm = reactive({
  type: '',
  status: ''
})

const tableData = ref([
  {
    id: 'DOC001',
    type: '出库',
    goodsName: '商品A',
    quantity: 100,
    unit: '件',
    applicant: '张三',
    applyTime: '2025-01-15 10:30:00',
    status: '待审核'
  },
  {
    id: 'DOC002',
    type: '出库',
    goodsName: '商品B',
    quantity: 50,
    unit: '箱',
    applicant: '李四',
    applyTime: '2025-01-15 09:20:00',
    status: '待审核'
  },
  {
    id: 'DOC003',
    type: '入库',
    goodsName: '商品C',
    quantity: 200,
    unit: '千克',
    applicant: '王五',
    applyTime: '2025-01-14 16:45:00',
    status: '已通过'
  }
])

onMounted(() => {
  total.value = tableData.value.length
})

const handleSearch = () => {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    ElMessage.success('查询完成')
  }, 500)
}

const handleReset = () => {
  searchForm.type = ''
  searchForm.status = ''
  handleSearch()
}

const handleApprove = (row) => {
  ElMessageBox.confirm('确定要通过此单据吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    row.status = '已通过'
    ElMessage.success('审核通过')
  })
}

const handleReject = (row) => {
  ElMessageBox.prompt('请输入拒绝原因', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    inputType: 'textarea'
  }).then(({ value }) => {
    row.status = '已拒绝'
    ElMessage.success('已拒绝')
  })
}

const handleViewDetail = (row) => {
  ElMessage.info(`查看单据${row.id}的详细信息`)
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
.approval-page {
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

