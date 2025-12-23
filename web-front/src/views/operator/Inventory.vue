<template>
  <div class="inventory-page">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>库存查询</span>
        </div>
      </template>
      <el-form :inline="true" :model="searchForm" class="search-form">
        <el-form-item label="货物名称">
          <el-input v-model="searchForm.goodsName" placeholder="请输入货物名称" clearable />
        </el-form-item>
        <el-form-item label="货物编号">
          <el-input v-model="searchForm.goodsCode" placeholder="请输入货物编号" clearable />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>

      <el-table :data="tableData" style="width: 100%" v-loading="loading">
        <el-table-column prop="goodsCode" label="货物编号" width="120" />
        <el-table-column prop="goodsName" label="货物名称" />
        <el-table-column prop="quantity" label="库存数量" width="120" />
        <el-table-column prop="unit" label="单位" width="80" />
        <el-table-column prop="location" label="仓库位置" width="150" />
        <el-table-column prop="supplier" label="供应商" width="150" />
        <el-table-column prop="lastUpdateTime" label="最后更新时间" width="180" />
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
  goodsName: '',
  goodsCode: ''
})

const tableData = ref([
  {
    goodsCode: 'GOODS001',
    goodsName: '商品A',
    quantity: 1000,
    unit: '件',
    location: 'A区-01-01',
    supplier: '供应商A',
    lastUpdateTime: '2025-01-15 10:30:00'
  },
  {
    goodsCode: 'GOODS002',
    goodsName: '商品B',
    quantity: 500,
    unit: '箱',
    location: 'B区-02-03',
    supplier: '供应商B',
    lastUpdateTime: '2025-01-15 09:20:00'
  },
  {
    goodsCode: 'GOODS003',
    goodsName: '商品C',
    quantity: 2000,
    unit: '千克',
    location: 'C区-03-05',
    supplier: '供应商C',
    lastUpdateTime: '2025-01-14 16:45:00'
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
  searchForm.goodsName = ''
  searchForm.goodsCode = ''
  handleSearch()
}

const handleViewDetail = (row) => {
  ElMessage.info(`查看${row.goodsName}的详细信息`)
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
.inventory-page {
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

