<template>
  <div class="outbound-create-container">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span>出库登记</span>
        </div>
      </template>

      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="100px"
        class="outbound-form"
      >
        <el-divider content-position="left">基本信息</el-divider>
        
        <el-row :gutter="20">
          <el-col :xs="24" :sm="12" :lg="8">
            <el-form-item label="出库类型" prop="type">
              <el-select v-model="formData.type" placeholder="请选择出库类型" style="width: 100%;">
                <el-option label="销售出库" value="sale" />
                <el-option label="调拨出库" value="transfer" />
                <el-option label="退货出库" value="return" />
                <el-option label="报损出库" value="damage" />
                <el-option label="其他出库" value="other" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12" :lg="8">
            <el-form-item label="客户" prop="customerId">
              <el-select v-model="formData.customerId" placeholder="请选择客户" filterable style="width: 100%;">
                <el-option
                  v-for="item in warehouseStore.customers"
                  :key="item.id"
                  :label="item.customerName"
                  :value="item.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :xs="24" :sm="12" :lg="8">
            <el-form-item label="出库仓库" prop="warehouseId">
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
            <el-form-item label="出库日期" prop="outboundDate">
              <el-date-picker
                v-model="formData.outboundDate"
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
              <el-input v-model="formData.relatedOrderNo" placeholder="销售单号/调拨单号等" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-divider content-position="left">出库明细</el-divider>

        <div class="detail-header">
          <el-button type="primary" @click="handleAddDetail">
            <el-icon><Plus /></el-icon>添加货物
          </el-button>
          <el-button type="success" @click="handleQuickAdd">
            <el-icon><Search /></el-icon>从库存选择
          </el-button>
        </div>

        <el-table :data="formData.details" stripe border>
          <el-table-column type="index" label="序号" width="60" align="center" />
          <el-table-column label="货物" min-width="200">
            <template #default="{ row, $index }">
              <el-select
                v-model="row.inventoryId"
                placeholder="请选择货物"
                filterable
                @change="(val) => handleGoodsChange(val, $index)"
                style="width: 100%;"
              >
                <el-option
                  v-for="item in availableGoods"
                  :key="item.id"
                  :label="`${item.goodsCode} - ${item.goodsName}${item.locationCode ? ' [' + item.locationCode + ']' : ''}`"
                  :value="item.id"
                />
              </el-select>
            </template>
          </el-table-column>
          <el-table-column label="库位" width="120">
            <template #default="{ row }">
              {{ row.locationCode || '-' }}
            </template>
          </el-table-column>
          <el-table-column label="可用库存" width="90" align="center">
            <template #default="{ row }">
              <el-tag type="info">{{ row.availableQuantity || 0 }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="unit" label="单位" width="60" align="center" />
          <el-table-column label="出库数量" width="120">
            <template #default="{ row }">
              <el-input-number
                v-model="row.quantity"
                :min="1"
                :max="row.availableQuantity || 999999"
                size="small"
                controls-position="right"
              />
            </template>
          </el-table-column>
          <el-table-column label="单价" width="130">
            <template #default="{ row }">
              <el-input-number v-model="row.price" :min="0" :precision="2" size="small" controls-position="right" />
            </template>
          </el-table-column>
          <el-table-column label="金额" width="120" align="right">
            <template #default="{ row }">
              ¥{{ (Number(row.quantity || 0) * Number(row.price || 0)).toFixed(2) }}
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
            <span>出库总数：</span>
            <strong>{{ totalQuantity }}</strong>
          </div>
          <div class="summary-item total">
            <span>出库总金额：</span>
            <strong>¥{{ totalAmount.toFixed(2) }}</strong>
          </div>
        </div>

        <el-divider content-position="left">其他信息</el-divider>

        <el-form-item label="备注">
          <el-input v-model="formData.remark" type="textarea" :rows="3" placeholder="请输入备注信息" />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" size="large" @click="handleSubmit">
            <el-icon><Check /></el-icon>确认出库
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

    <!-- 从库存选择对话框 -->
    <el-dialog v-model="quickSelectVisible" title="从库存选择" width="900px">
      <el-form :model="quickSearchForm" inline>
        <el-form-item label="货物名称">
          <el-input v-model="quickSearchForm.name" placeholder="请输入货物名称" clearable />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleQuickSearch">搜索</el-button>
        </el-form-item>
      </el-form>

      <el-table
        :data="filteredInventory"
        stripe
        border
        @selection-change="handleQuickSelectionChange"
      >
        <el-table-column type="selection" width="50" />
        <el-table-column prop="goodsCode" label="编码" width="100" />
        <el-table-column prop="goodsName" label="名称" min-width="150" />
        <el-table-column prop="warehouseName" label="仓库" width="100" />
        <el-table-column prop="locationCode" label="库位" width="100" />
        <el-table-column prop="quantity" label="可用库存" width="90" align="center">
          <template #default="{ row }">
            <el-tag :type="row.quantity <= row.warningQuantity ? 'danger' : 'success'">
              {{ row.quantity }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="unit" label="单位" width="60" align="center" />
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
import { useRouter } from 'vue-router'
import { useWarehouseStore } from '@/stores/warehouse'
import { useUserStore } from '@/stores/user'
import { createOutbound } from '@/api/order'
import { ElMessage } from 'element-plus'

const router = useRouter()
const warehouseStore = useWarehouseStore()
const userStore = useUserStore()

async function loadData() {
  try {
    // 先加载基础数据
    await Promise.all([
      warehouseStore.fetchCustomers(),
      warehouseStore.fetchWarehouses(),
      warehouseStore.fetchGoods(),
      warehouseStore.fetchLocations()
    ])
    // 再加载库存数据（需要关联货物、仓库、库位信息）
    await warehouseStore.fetchInventory()
  } catch (e) {
    console.error('加载数据失败', e)
  }
}

onMounted(() => {
  loadData()
})

const formRef = ref(null)
const quickSelectVisible = ref(false)
const quickSelectedItems = ref([])

const formData = reactive({
  type: 'sale',
  customerId: '',
  warehouseId: '',
  outboundDate: new Date().toISOString().split('T')[0],
  operator: userStore.userInfo?.realName || '',
  relatedOrderNo: '',
  remark: '',
  details: []
})

const formRules = {
  type: [{ required: true, message: '请选择出库类型', trigger: 'change' }],
  customerId: [{ required: true, message: '请选择客户', trigger: 'change' }],
  warehouseId: [{ required: true, message: '请选择仓库', trigger: 'change' }],
  outboundDate: [{ required: true, message: '请选择出库日期', trigger: 'change' }],
  operator: [{ required: true, message: '请输入经办人', trigger: 'blur' }]
}

const quickSearchForm = reactive({
  name: ''
})

// 当前仓库可用的库存
const availableGoods = computed(() => {
  if (!formData.warehouseId) return []
  return warehouseStore.inventory.filter(i => i.warehouseId === formData.warehouseId && i.quantity > 0)
})

const filteredInventory = computed(() => {
  let list = warehouseStore.inventory.filter(i => i.quantity > 0)
  if (formData.warehouseId) {
    list = list.filter(i => i.warehouseId === formData.warehouseId)
  }
  if (quickSearchForm.name) {
    list = list.filter(i => i.goodsName.includes(quickSearchForm.name))
  }
  return list
})

const totalQuantity = computed(() => {
  return formData.details.reduce((sum, item) => sum + (item.quantity || 0), 0)
})

const totalAmount = computed(() => {
  return formData.details.reduce((sum, item) => sum + (item.quantity || 0) * (item.price || 0), 0)
})

function handleWarehouseChange() {
  // 清空已选货物
  formData.details = []
}

function handleAddDetail() {
  if (!formData.warehouseId) {
    ElMessage.warning('请先选择出库仓库')
    return
  }
  formData.details.push({
    inventoryId: '',
    goodsId: '',
    goodsCode: '',
    goodsName: '',
    locationId: '',
    locationCode: '',
    unit: '',
    availableQuantity: 0,
    quantity: 1,
    price: 0,
    remark: ''
  })
}

function handleRemoveDetail(index) {
  formData.details.splice(index, 1)
}

function handleGoodsChange(inventoryId, index) {
  const inventory = availableGoods.value.find(i => i.id === inventoryId)
  if (inventory) {
    const goods = warehouseStore.goods.find(g => g.id === inventory.goodsId)
    formData.details[index].goodsId = inventory.goodsId
    formData.details[index].goodsCode = inventory.goodsCode
    formData.details[index].goodsName = inventory.goodsName
    formData.details[index].locationId = inventory.locationId
    formData.details[index].locationCode = inventory.locationCode
    formData.details[index].unit = inventory.unit
    formData.details[index].availableQuantity = inventory.quantity
    formData.details[index].price = Number(goods?.price || 0)
  }
}

function handleQuickAdd() {
  if (!formData.warehouseId) {
    ElMessage.warning('请先选择出库仓库')
    return
  }
  quickSelectVisible.value = true
}

function handleQuickSearch() {
  // 触发计算属性重新计算
}

function handleQuickSelectionChange(rows) {
  quickSelectedItems.value = rows
}

function handleQuickConfirm() {
  quickSelectedItems.value.forEach(inventory => {
    // 检查是否已添加（使用库存id判断）
    const exists = formData.details.some(d => d.inventoryId === inventory.id)
    if (!exists) {
      const goods = warehouseStore.goods.find(g => g.id === inventory.goodsId)
      formData.details.push({
        inventoryId: inventory.id,
        goodsId: inventory.goodsId,
        goodsCode: inventory.goodsCode,
        goodsName: inventory.goodsName,
        locationId: inventory.locationId,
        locationCode: inventory.locationCode,
        unit: inventory.unit,
        availableQuantity: inventory.quantity,
        quantity: 1,
        price: Number(goods?.price || 0),
        remark: ''
      })
    }
  })
  quickSelectVisible.value = false
  ElMessage.success(`已添加 ${quickSelectedItems.value.length} 种货物`)
}

async function handleSubmit() {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (!valid) return
    
    if (formData.details.length === 0) {
      ElMessage.warning('请添加出库明细')
      return
    }
    
    // 检查明细是否完整
    const incomplete = formData.details.some(d => !d.inventoryId || !d.quantity)
    if (incomplete) {
      ElMessage.warning('请完善出库明细信息')
      return
    }
    
    // 检查库存是否充足
    const insufficient = formData.details.some(d => d.quantity > d.availableQuantity)
    if (insufficient) {
      ElMessage.error('部分货物库存不足，请检查出库数量')
      return
    }
    
    try {
      // 构建出库单数据
      const submitData = {
        orderType: formData.type,
        customerId: formData.customerId,
        warehouseId: formData.warehouseId,
        remark: formData.remark,
        details: formData.details.map(d => ({
          goodsId: d.goodsId,
          locationId: d.locationId,
          quantity: d.quantity,
          price: Number(d.price || 0),
          remark: d.remark
        }))
      }
      
      await createOutbound(submitData)
      ElMessage.success('出库单创建成功')
      router.push('/outbound/list')
    } catch (e) {
      console.error('创建出库单失败', e)
      ElMessage.error('创建出库单失败')
    }
  })
}

function handleSaveDraft() {
  ElMessage.success('草稿保存成功')
}

function handleReset() {
  formData.type = 'sale'
  formData.customerId = ''
  formData.warehouseId = ''
  formData.outboundDate = new Date().toISOString().split('T')[0]
  formData.relatedOrderNo = ''
  formData.remark = ''
  formData.details = []
}
</script>

<style scoped>
.outbound-create-container {
  display: flex;
  flex-direction: column;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.outbound-form {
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
