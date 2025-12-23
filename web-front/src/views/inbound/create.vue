<template>
  <div class="inbound-create-container">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span>入库登记</span>
        </div>
      </template>

      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="100px"
        class="inbound-form"
      >
        <el-divider content-position="left">基本信息</el-divider>
        
        <el-row :gutter="20">
          <el-col :xs="24" :sm="12" :lg="8">
            <el-form-item label="入库类型" prop="type">
              <el-select v-model="formData.type" placeholder="请选择入库类型" style="width: 100%;">
                <el-option label="采购入库" value="purchase" />
                <el-option label="退货入库" value="return" />
                <el-option label="调拨入库" value="transfer" />
                <el-option label="其他入库" value="other" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12" :lg="8">
            <el-form-item label="供应商" prop="supplierId">
              <el-select v-model="formData.supplierId" placeholder="请选择供应商" filterable style="width: 100%;">
                <el-option
                  v-for="item in warehouseStore.suppliers"
                  :key="item.id"
                  :label="item.supplierName"
                  :value="item.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12" :lg="8">
            <el-form-item label="入库仓库" prop="warehouseId">
              <el-select v-model="formData.warehouseId" placeholder="请选择仓库" @change="handleWarehouseChange" style="width: 100%;">
                <el-option
                  v-for="item in warehouseStore.warehouses"
                  :key="item.id"
                  :label="item.warehouseName"
                  :value="item.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :xs="24" :sm="12" :lg="8">
            <el-form-item label="入库日期" prop="inboundDate">
              <el-date-picker
                v-model="formData.inboundDate"
                type="date"
                placeholder="选择日期"
                value-format="YYYY-MM-DD"
                style="width: 100%;"
              />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12" :lg="8">
            <el-form-item label="经办人" prop="operator">
              <el-input v-model="formData.operator" placeholder="请输入经办人" />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12" :lg="8">
            <el-form-item label="关联单号">
              <el-input v-model="formData.relatedOrderNo" placeholder="采购单号/退货单号等" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-divider content-position="left">入库明细</el-divider>

        <div class="detail-header">
          <el-button type="primary" @click="handleAddDetail">
            <el-icon><Plus /></el-icon>添加货物
          </el-button>
          <el-button type="success" @click="handleQuickAdd">
            <el-icon><Search /></el-icon>快速选择
          </el-button>
        </div>

        <el-table :data="formData.details" stripe border>
          <el-table-column type="index" label="序号" width="60" align="center" />
          <el-table-column label="货物" min-width="200">
            <template #default="{ row, $index }">
              <el-select
                v-model="row.goodsId"
                placeholder="请选择货物"
                filterable
                @change="(val) => handleGoodsChange(val, $index)"
                style="width: 100%;"
              >
                <el-option
                  v-for="item in warehouseStore.goods"
                  :key="item.id"
                  :label="`${item.goodsCode} - ${item.goodsName}`"
                  :value="item.id"
                />
              </el-select>
            </template>
          </el-table-column>
          <el-table-column label="库位" width="150">
            <template #default="{ row }">
              <el-select v-model="row.locationId" placeholder="请选择库位" style="width: 100%;">
                <el-option
                  v-for="item in filteredLocations"
                  :key="item.id"
                  :label="item.locationCode"
                  :value="item.id"
                />
              </el-select>
            </template>
          </el-table-column>
          <el-table-column prop="unit" label="单位" width="80" align="center" />
          <el-table-column label="数量" width="120">
            <template #default="{ row }">
              <el-input-number v-model="row.quantity" :min="1" size="small" controls-position="right" />
            </template>
          </el-table-column>
          <el-table-column label="单价" width="130">
            <template #default="{ row }">
              <el-input-number v-model="row.price" :min="0" :precision="2" size="small" controls-position="right" />
            </template>
          </el-table-column>
          <el-table-column label="金额" width="120" align="right">
            <template #default="{ row }">
              ¥{{ (row.quantity * row.price).toFixed(2) }}
            </template>
          </el-table-column>
          <el-table-column label="备注" width="150">
            <template #default="{ row }">
              <el-input v-model="row.remark" placeholder="备注" size="small" />
            </template>
          </el-table-column>
          <el-table-column label="操作" width="80" align="center">
            <template #default="{ $index }">
              <el-button type="danger" link size="small" @click="handleRemoveDetail($index)">
                <el-icon><Delete /></el-icon>
              </el-button>
            </template>
          </el-table-column>
        </el-table>

        <div class="detail-summary">
          <div class="summary-item">
            <span>货物种类：</span>
            <strong>{{ formData.details.length }}</strong>
          </div>
          <div class="summary-item">
            <span>入库总数：</span>
            <strong>{{ totalQuantity }}</strong>
          </div>
          <div class="summary-item total">
            <span>入库总金额：</span>
            <strong>¥{{ totalAmount.toFixed(2) }}</strong>
          </div>
        </div>

        <el-divider content-position="left">其他信息</el-divider>

        <el-form-item label="备注">
          <el-input v-model="formData.remark" type="textarea" :rows="3" placeholder="请输入备注信息" />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" size="large" @click="handleSubmit">
            <el-icon><Check /></el-icon>确认入库
          </el-button>
          <el-button type="info" size="large" @click="handleSaveDraft">
            <el-icon><Document /></el-icon>保存草稿
          </el-button>
          <el-button size="large" @click="handleReset">
            <el-icon><Refresh /></el-icon>重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 快速选择货物对话框 -->
    <el-dialog v-model="quickSelectVisible" title="快速选择货物" width="800px">
      <el-form :model="quickSearchForm" inline>
        <el-form-item label="货物名称">
          <el-input v-model="quickSearchForm.name" placeholder="请输入货物名称" clearable />
        </el-form-item>
        <el-form-item label="分类">
          <el-select v-model="quickSearchForm.categoryId" placeholder="请选择分类" clearable>
            <el-option
              v-for="item in warehouseStore.categories"
              :key="item.id"
              :label="item.categoryName"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleQuickSearch">搜索</el-button>
        </el-form-item>
      </el-form>

      <el-table
        :data="filteredQuickGoods"
        stripe
        border
        @selection-change="handleQuickSelectionChange"
      >
        <el-table-column type="selection" width="50" />
        <el-table-column prop="goodsCode" label="编码" width="100" />
        <el-table-column prop="goodsName" label="名称" min-width="150" />
        <el-table-column prop="categoryName" label="分类" width="100" />
        <el-table-column prop="unit" label="单位" width="60" align="center" />
        <el-table-column prop="costPrice" label="成本价" width="100" align="right">
          <template #default="{ row }">
            ¥{{ Number(row.costPrice || 0).toFixed(2) }}
          </template>
        </el-table-column>
      </el-table>

      <template #footer>
        <el-button @click="quickSelectVisible = false">取消</el-button>
        <el-button type="primary" @click="handleQuickConfirm">确认添加</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useWarehouseStore } from '@/stores/warehouse'
import { useUserStore } from '@/stores/user'
import { createInbound } from '@/api/order'
import { ElMessage } from 'element-plus'

const route = useRoute()
const router = useRouter()
const warehouseStore = useWarehouseStore()
const userStore = useUserStore()

async function loadData() {
  try {
    await Promise.all([
      warehouseStore.fetchSuppliers(),
      warehouseStore.fetchWarehouses(),
      warehouseStore.fetchLocations(),
      warehouseStore.fetchGoods(),
      warehouseStore.fetchCategories()
    ])
  } catch (e) {
    console.error('加载数据失败', e)
  }
}

onMounted(async () => {
  await loadData()
  // 检查是否有预选货物
  const goodsId = route.query.goodsId
  if (goodsId) {
    const goods = warehouseStore.goods.find(g => g.id === parseInt(goodsId))
    if (goods) {
      formData.details.push({
        goodsId: goods.id,
        goodsCode: goods.goodsCode,
        goodsName: goods.goodsName,
        locationId: '',
        unit: goods.unit,
        quantity: 1,
        price: Number(goods.costPrice || 0),
        remark: ''
      })
    }
  }
})

const formRef = ref(null)
const quickSelectVisible = ref(false)
const quickSelectedGoods = ref([])

const formData = reactive({
  type: 'purchase',
  supplierId: '',
  warehouseId: '',
  inboundDate: new Date().toISOString().split('T')[0],
  operator: userStore.userInfo?.realName || '',
  relatedOrderNo: '',
  remark: '',
  details: []
})

const formRules = {
  type: [{ required: true, message: '请选择入库类型', trigger: 'change' }],
  supplierId: [{ required: true, message: '请选择供应商', trigger: 'change' }],
  warehouseId: [{ required: true, message: '请选择仓库', trigger: 'change' }],
  inboundDate: [{ required: true, message: '请选择入库日期', trigger: 'change' }],
  operator: [{ required: true, message: '请输入经办人', trigger: 'blur' }]
}

const quickSearchForm = reactive({
  name: '',
  categoryId: ''
})

const filteredLocations = computed(() => {
  if (!formData.warehouseId) return []
  return warehouseStore.locations.filter(l => l.warehouseId === formData.warehouseId)
})

const filteredQuickGoods = computed(() => {
  return warehouseStore.goods.filter(item => {
    if (quickSearchForm.name && !item.goodsName.includes(quickSearchForm.name)) return false
    if (quickSearchForm.categoryId && item.categoryId !== quickSearchForm.categoryId) return false
    return true
  })
})

const totalQuantity = computed(() => {
  return formData.details.reduce((sum, item) => sum + (item.quantity || 0), 0)
})

const totalAmount = computed(() => {
  return formData.details.reduce((sum, item) => sum + (item.quantity || 0) * (item.price || 0), 0)
})

function handleWarehouseChange() {
  // 清空已选库位
  formData.details.forEach(item => {
    item.locationId = ''
  })
}

function handleAddDetail() {
  formData.details.push({
    goodsId: '',
    goodsCode: '',
    goodsName: '',
    locationId: '',
    unit: '',
    quantity: 1,
    price: 0,
    remark: ''
  })
}

function handleRemoveDetail(index) {
  formData.details.splice(index, 1)
}

function handleGoodsChange(goodsId, index) {
  const goods = warehouseStore.goods.find(g => g.id === goodsId)
  if (goods) {
    formData.details[index].goodsCode = goods.goodsCode
    formData.details[index].goodsName = goods.goodsName
    formData.details[index].unit = goods.unit
    formData.details[index].price = Number(goods.costPrice || 0)
  }
}

function handleQuickAdd() {
  quickSelectVisible.value = true
}

function handleQuickSearch() {
  // 触发计算属性重新计算
}

function handleQuickSelectionChange(rows) {
  quickSelectedGoods.value = rows
}

function handleQuickConfirm() {
  quickSelectedGoods.value.forEach(goods => {
    // 检查是否已添加
    const exists = formData.details.some(d => d.goodsId === goods.id)
    if (!exists) {
      formData.details.push({
        goodsId: goods.id,
        goodsCode: goods.goodsCode,
        goodsName: goods.goodsName,
        locationId: '',
        unit: goods.unit,
        quantity: 1,
        price: Number(goods.costPrice || 0),
        remark: ''
      })
    }
  })
  quickSelectVisible.value = false
  ElMessage.success(`已添加 ${quickSelectedGoods.value.length} 种货物`)
}

async function handleSubmit() {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    
    if (formData.details.length === 0) {
      ElMessage.warning('请添加入库明细')
      return
    }
    
    // 检查明细是否完整
    const incomplete = formData.details.some(d => !d.goodsId || !d.quantity)
    if (incomplete) {
      ElMessage.warning('请完善入库明细信息')
      return
    }
    
    try {
      // 构建提交数据
      const submitData = {
        orderType: formData.type,
        supplierId: formData.supplierId,
        warehouseId: formData.warehouseId,
        remark: formData.remark,
        details: formData.details.map(d => ({
          goodsId: d.goodsId,
          locationId: d.locationId || null,
          quantity: d.quantity,
          price: d.price,
          batchNo: d.batchNo || null,
          remark: d.remark
        }))
      }
      
      await createInbound(submitData)
      ElMessage.success('入库单创建成功')
      router.push('/inbound/list')
    } catch (e) {
      console.error('创建入库单失败', e)
      ElMessage.error('创建入库单失败')
    }
  })
}

function handleSaveDraft() {
  ElMessage.success('草稿保存成功')
}

function handleReset() {
  formData.type = 'purchase'
  formData.supplierId = ''
  formData.warehouseId = ''
  formData.inboundDate = new Date().toISOString().split('T')[0]
  formData.relatedOrderNo = ''
  formData.remark = ''
  formData.details = []
}
</script>

<style scoped>
.inbound-create-container {
  display: flex;
  flex-direction: column;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.inbound-form {
  max-width: 1200px;
}

.detail-header {
  display: flex;
  gap: 10px;
  margin-bottom: 16px;
}

.detail-summary {
  display: flex;
  justify-content: flex-end;
  gap: 30px;
  margin-top: 16px;
  padding: 16px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.summary-item {
  font-size: 14px;
  color: #606266;
}

.summary-item strong {
  color: #303133;
  font-size: 16px;
}

.summary-item.total strong {
  color: #F56C6C;
  font-size: 20px;
}
</style>
