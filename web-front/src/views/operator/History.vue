<template>
  <div class="history-page">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>操作记录</span>
        </div>
      </template>
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="操作类型">
          <el-select v-model="searchForm.type" placeholder="请选择操作类型" clearable style="width: 150px">
            <el-option label="全部" value="" />
            <el-option label="入库" value="入库" />
            <el-option label="出库" value="出库" />
            <el-option label="盘点" value="盘点" />
          </el-select>
        </el-form-item>
        <el-form-item label="货物名称">
          <el-input v-model="searchForm.goodsName" placeholder="请输入货物名称" clearable />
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
        <el-table-column prop="id" label="记录ID" width="100" />
        <el-table-column prop="type" label="操作类型" width="100">
          <template #default="scope">
            <el-tag :type="scope.row.type === '入库' ? 'success' : scope.row.type === '出库' ? 'warning' : 'info'">
              {{ scope.row.type }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="goodsCode" label="货物编号" width="120" />
        <el-table-column prop="goodsName" label="货物名称" />
        <el-table-column prop="quantity" label="数量" width="100" />
        <el-table-column prop="unit" label="单位" width="80" />
        <el-table-column prop="operator" label="操作员" width="100" />
        <el-table-column prop="time" label="操作时间" width="180" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="scope">
            <el-tag :type="scope.row.status === '已完成' ? 'success' : 'warning'">
              {{ scope.row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="scope">
            <el-button type="primary" link @click="handleViewDetail(scope.row)">详情</el-button>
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
  goodsName: '',
  dateRange: []
})

const tableData = ref([
  {
    id: 'REC001',
    type: '入库',
    goodsCode: 'GOODS001',
    goodsName: '商品A',
    quantity: 100,
    unit: '件',
    operator: '张三',
    time: '2025-01-15 10:30:00',
    status: '已完成'
  },
  {
    id: 'REC002',
    type: '出库',
    goodsCode: 'GOODS002',
    goodsName: '商品B',
    quantity: 50,
    unit: '箱',
    operator: '李四',
    time: '2025-01-15 09:20:00',
    status: '已完成'
  },
  {
    id: 'REC003',
    type: '盘点',
    goodsCode: 'GOODS003',
    goodsName: '商品C',
    quantity: 2000,
    unit: '千克',
    operator: '王五',
    time: '2025-01-14 16:45:00',
    status: '已完成'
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
  searchForm.goodsName = ''
  searchForm.dateRange = []
  handleSearch()
}

const handleViewDetail = (row) => {
  ElMessage.info(`查看记录${row.id}的详细信息`)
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
.history-page {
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

