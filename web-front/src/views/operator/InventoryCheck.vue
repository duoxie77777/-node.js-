<template>
  <div class="inventory-check-page">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>库存盘点</span>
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
        <el-table-column prop="systemQuantity" label="系统数量" width="120" />
        <el-table-column prop="unit" label="单位" width="80" />
        <el-table-column prop="location" label="仓库位置" width="150" />
        <el-table-column label="实际数量" width="150">
          <template #default="scope">
            <el-input-number
              v-model="scope.row.actualQuantity"
              :min="0"
              :precision="0"
              style="width: 100%"
            />
          </template>
        </el-table-column>
        <el-table-column label="差异" width="120">
          <template #default="scope">
            <span :style="{ color: scope.row.difference !== 0 ? '#f56c6c' : '#67c23a' }">
              {{ scope.row.difference > 0 ? '+' : '' }}{{ scope.row.difference }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="scope">
            <el-button type="primary" size="small" @click="handleSave(scope.row)">保存</el-button>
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

      <div class="action-bar" style="margin-top: 20px">
        <el-button type="success" @click="handleBatchSave">批量保存</el-button>
        <el-button type="warning" @click="handleGenerateReport">生成盘点报告</el-button>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from 'vue'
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
    systemQuantity: 1000,
    actualQuantity: 1000,
    unit: '件',
    location: 'A区-01-01',
    difference: 0
  },
  {
    goodsCode: 'GOODS002',
    goodsName: '商品B',
    systemQuantity: 500,
    actualQuantity: 500,
    unit: '箱',
    location: 'B区-02-03',
    difference: 0
  },
  {
    goodsCode: 'GOODS003',
    goodsName: '商品C',
    systemQuantity: 2000,
    actualQuantity: 2000,
    unit: '千克',
    location: 'C区-03-05',
    difference: 0
  }
])

onMounted(() => {
  total.value = tableData.value.length
  tableData.value.forEach(item => {
    watch(() => item.actualQuantity, (newVal) => {
      item.difference = newVal - item.systemQuantity
    })
  })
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

const handleSave = (row) => {
  row.difference = row.actualQuantity - row.systemQuantity
  ElMessage.success(`${row.goodsName}盘点数据已保存`)
}

const handleBatchSave = () => {
  ElMessage.success('批量保存成功')
}

const handleGenerateReport = () => {
  ElMessage.info('正在生成盘点报告...')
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
.inventory-check-page {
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

.action-bar {
  display: flex;
  gap: 10px;
}
</style>

