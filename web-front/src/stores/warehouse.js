import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import * as warehouseApi from '@/api/warehouse'
import * as goodsApi from '@/api/goods'
import * as inventoryApi from '@/api/inventory'
import * as supplierApi from '@/api/supplier'
import * as orderApi from '@/api/order'
import * as dashboardApi from '@/api/dashboard'
import * as logApi from '@/api/log'

export const useWarehouseStore = defineStore('warehouse', () => {
  // 数据列表
  const warehouses = ref([])
  const locations = ref([])
  const categories = ref([])
  const goods = ref([])
  const inventory = ref([])
  const suppliers = ref([])
  const customers = ref([])
  const inboundRecords = ref([])
  const outboundRecords = ref([])
  const operationLogs = ref([])
  const warningList = ref([])
  const stats = ref({})

  // 分页信息
  const pagination = ref({ page: 1, pageSize: 10, total: 0 })

  // 计算属性
  const warehouseOptions = computed(() => warehouses.value.map(w => ({ label: w.warehouseName, value: w.id })))
  const categoryOptions = computed(() => categories.value.filter(c => c.parentId === 0).map(c => ({ label: c.categoryName, value: c.id })))
  const goodsOptions = computed(() => goods.value.map(g => ({ label: g.goodsName, value: g.id, code: g.goodsCode })))
  const supplierOptions = computed(() => suppliers.value.map(s => ({ label: s.supplierName, value: s.id })))
  const customerOptions = computed(() => customers.value.map(c => ({ label: c.customerName, value: c.id })))
  const warningInventory = computed(() => warningList.value)
  const statistics = computed(() => stats.value)

  // ============ 仓库 ============
  async function fetchWarehouses(params = {}) {
    const res = await warehouseApi.getWarehouseList(params)
    // 兼容直接返回数组或分页对象的情况
    if (Array.isArray(res)) {
      warehouses.value = res
      pagination.value = { page: 1, pageSize: 10, total: res.length }
    } else {
      warehouses.value = res?.list || []
      pagination.value = { page: res?.page || 1, pageSize: res?.pageSize || 10, total: res?.total || 0 }
    }
    return res
  }

  async function addWarehouse(data) {
    await warehouseApi.createWarehouse(data)
    await fetchWarehouses()
  }

  async function updateWarehouse(data) {
    await warehouseApi.updateWarehouse(data.id, data)
    await fetchWarehouses()
  }

  async function deleteWarehouse(id) {
    await warehouseApi.deleteWarehouse(id)
    await fetchWarehouses()
  }

  // ============ 库位 ============
  async function fetchLocations(params = {}) {
    const res = await warehouseApi.getLocationList(params)
    // 兼容直接返回数组或分页对象的情况
    if (Array.isArray(res)) {
      locations.value = res
      pagination.value = { page: 1, pageSize: 10, total: res.length }
    } else {
      locations.value = res?.list || []
      pagination.value = { page: res?.page || 1, pageSize: res?.pageSize || 10, total: res?.total || 0 }
    }
    return res
  }

  async function addLocation(data) {
    await warehouseApi.createLocation(data)
    await fetchLocations()
  }

  async function updateLocation(data) {
    await warehouseApi.updateLocation(data.id, data)
    await fetchLocations()
  }

  async function deleteLocation(id) {
    await warehouseApi.deleteLocation(id)
    await fetchLocations()
  }

  function getLocationsByWarehouse(warehouseId) {
    return locations.value.filter(l => l.warehouseId === warehouseId)
  }

  // ============ 分类 ============
  async function fetchCategories() {
    const res = await goodsApi.getCategoryList()
    // 兼容直接返回数组或分页对象的情况
    if (Array.isArray(res)) {
      categories.value = res
    } else {
      categories.value = res?.list || res || []
    }
    return categories.value
  }

  async function addCategory(data) {
    await goodsApi.createCategory(data)
    await fetchCategories()
  }

  async function updateCategory(data) {
    await goodsApi.updateCategory(data.id, data)
    await fetchCategories()
  }

  async function deleteCategory(id) {
    await goodsApi.deleteCategory(id)
    await fetchCategories()
  }

  // ============ 货物 ============
  async function fetchGoods(params = {}) {
    const res = await goodsApi.getGoodsList(params)
    // 兼容直接返回数组或分页对象的情况
    if (Array.isArray(res)) {
      goods.value = res
      pagination.value = { page: 1, pageSize: 10, total: res.length }
      return { list: res, total: res.length, page: 1, pageSize: 10 }
    }
    goods.value = res?.list || []
    pagination.value = { page: res?.page || 1, pageSize: res?.pageSize || 10, total: res?.total || 0 }
    return res
  }

  async function addGoods(data) {
    await goodsApi.createGoods(data)
    await fetchGoods()
  }

  async function updateGoods(data) {
    await goodsApi.updateGoods(data.id, data)
    await fetchGoods()
  }

  async function deleteGoods(id) {
    await goodsApi.deleteGoods(id)
    await fetchGoods()
  }

  // ============ 库存 ============
  async function fetchInventory(params = {}) {
    const res = await inventoryApi.getInventoryList(params)
    // 兼容直接返回数组或分页对象的情况
    let list = []
    if (Array.isArray(res)) {
      list = res
    } else {
      list = res?.list || []
      pagination.value = { page: res?.page || 1, pageSize: res?.pageSize || 10, total: res?.total || 0 }
    }
    // 关联货物、仓库、库位信息
    inventory.value = list.map(item => {
      const goodsItem = goods.value.find(g => g.id === item.goodsId)
      const warehouseItem = warehouses.value.find(w => w.id === item.warehouseId)
      const locationItem = locations.value.find(l => l.id === item.locationId)
      return {
        ...item,
        goodsCode: goodsItem?.goodsCode || '',
        goodsName: goodsItem?.goodsName || '',
        unit: goodsItem?.unit || '',
        warningQuantity: goodsItem?.minStock || 0,
        warehouseName: warehouseItem?.warehouseName || '',
        locationCode: locationItem?.locationCode || '',
        lastUpdateTime: item.updateTime ? new Date(item.updateTime).toLocaleDateString() : ''
      }
    })
    return res
  }

  async function fetchWarningInventory() {
    // 先确保加载了货物和仓库数据
    if (goods.value.length === 0) await fetchGoods()
    if (warehouses.value.length === 0) await fetchWarehouses()
    if (locations.value.length === 0) await fetchLocations()
    
    const res = await inventoryApi.getInventoryWarning()
    let list = Array.isArray(res) ? res : (res?.list || res || [])
    // 关联货物、仓库、库位信息
    warningList.value = list.map(item => {
      const goodsItem = goods.value.find(g => g.id === item.goodsId)
      const warehouseItem = warehouses.value.find(w => w.id === item.warehouseId)
      const locationItem = locations.value.find(l => l.id === item.locationId)
      return {
        ...item,
        goodsCode: goodsItem?.goodsCode || '',
        goodsName: goodsItem?.goodsName || '',
        unit: goodsItem?.unit || '',
        warningQuantity: goodsItem?.minStock || 0,
        warehouseName: warehouseItem?.warehouseName || '',
        locationCode: locationItem?.locationCode || '',
        lastUpdateTime: item.updateTime ? new Date(item.updateTime).toLocaleDateString() : ''
      }
    })
    return warningList.value
  }

  function getInventoryByGoods(goodsId) {
    return inventory.value.filter(i => i.goodsId === goodsId)
  }

  // ============ 供应商 ============
  async function fetchSuppliers(params = {}) {
    const res = await supplierApi.getSupplierList(params)
    // 兼容直接返回数组或分页对象的情况
    if (Array.isArray(res)) {
      suppliers.value = res
      pagination.value = { page: 1, pageSize: 10, total: res.length }
    } else {
      suppliers.value = res?.list || []
      pagination.value = { page: res?.page || 1, pageSize: res?.pageSize || 10, total: res?.total || 0 }
    }
    return res
  }

  async function addSupplier(data) {
    await supplierApi.createSupplier(data)
    await fetchSuppliers()
  }

  async function updateSupplier(data) {
    await supplierApi.updateSupplier(data.id, data)
    await fetchSuppliers()
  }

  async function deleteSupplier(id) {
    await supplierApi.deleteSupplier(id)
    await fetchSuppliers()
  }

  // ============ 客户 ============
  async function fetchCustomers(params = {}) {
    const res = await supplierApi.getCustomerList(params)
    // 兼容直接返回数组或分页对象的情况
    if (Array.isArray(res)) {
      customers.value = res
      pagination.value = { page: 1, pageSize: 10, total: res.length }
    } else {
      customers.value = res?.list || []
      pagination.value = { page: res?.page || 1, pageSize: res?.pageSize || 10, total: res?.total || 0 }
    }
    return res
  }

  async function addCustomer(data) {
    await supplierApi.createCustomer(data)
    await fetchCustomers()
  }

  async function updateCustomer(data) {
    await supplierApi.updateCustomer(data.id, data)
    await fetchCustomers()
  }

  async function deleteCustomer(id) {
    await supplierApi.deleteCustomer(id)
    await fetchCustomers()
  }

  // ============ 入库 ============
  async function fetchInboundRecords(params = {}) {
    const res = await orderApi.getInboundList(params)
    // 兼容直接返回数组或分页对象的情况
    if (Array.isArray(res)) {
      inboundRecords.value = res
      pagination.value = { page: 1, pageSize: 10, total: res.length }
    } else {
      inboundRecords.value = res?.list || []
      pagination.value = { page: res?.page || 1, pageSize: res?.pageSize || 10, total: res?.total || 0 }
    }
    return res
  }

  async function addInboundRecord(data) {
    await orderApi.createInbound(data)
    await fetchInboundRecords()
  }

  // ============ 出库 ============
  async function fetchOutboundRecords(params = {}) {
    const res = await orderApi.getOutboundList(params)
    // 兼容直接返回数组或分页对象的情况
    if (Array.isArray(res)) {
      outboundRecords.value = res
      pagination.value = { page: 1, pageSize: 10, total: res.length }
    } else {
      outboundRecords.value = res?.list || []
      pagination.value = { page: res?.page || 1, pageSize: res?.pageSize || 10, total: res?.total || 0 }
    }
    return res
  }

  async function addOutboundRecord(data) {
    await orderApi.createOutbound(data)
    await fetchOutboundRecords()
  }

  // ============ 统计 ============
  async function fetchStats() {
    const res = await dashboardApi.getStats()
    stats.value = res || {}
    return res
  }

  async function fetchChartData(type = 'week') {
    return await dashboardApi.getChartData(type)
  }

  async function fetchCategoryDistribution() {
    return await dashboardApi.getCategoryDistribution()
  }

  async function fetchWarehouseCapacity() {
    return await dashboardApi.getWarehouseCapacity()
  }

  // ============ 日志 ============
  async function fetchLogs(params = {}) {
    const res = await logApi.getLogList(params)
    // 兼容直接返回数组或分页对象的情况
    if (Array.isArray(res)) {
      operationLogs.value = res
      pagination.value = { page: 1, pageSize: 10, total: res.length }
    } else {
      operationLogs.value = res?.list || []
      pagination.value = { page: res?.page || 1, pageSize: res?.pageSize || 10, total: res?.total || 0 }
    }
    return res
  }

  return {
    warehouses,
    locations,
    categories,
    goods,
    inventory,
    suppliers,
    customers,
    inboundRecords,
    outboundRecords,
    operationLogs,
    pagination,
    warehouseOptions,
    categoryOptions,
    goodsOptions,
    supplierOptions,
    customerOptions,
    warningInventory,
    statistics,
    // 仓库
    fetchWarehouses,
    addWarehouse,
    updateWarehouse,
    deleteWarehouse,
    // 库位
    fetchLocations,
    addLocation,
    updateLocation,
    deleteLocation,
    getLocationsByWarehouse,
    // 分类
    fetchCategories,
    addCategory,
    updateCategory,
    deleteCategory,
    // 货物
    fetchGoods,
    addGoods,
    updateGoods,
    deleteGoods,
    // 库存
    fetchInventory,
    fetchWarningInventory,
    getInventoryByGoods,
    // 供应商
    fetchSuppliers,
    addSupplier,
    updateSupplier,
    deleteSupplier,
    // 客户
    fetchCustomers,
    addCustomer,
    updateCustomer,
    deleteCustomer,
    // 入库
    fetchInboundRecords,
    addInboundRecord,
    // 出库
    fetchOutboundRecords,
    addOutboundRecord,
    // 统计
    fetchStats,
    fetchChartData,
    fetchCategoryDistribution,
    fetchWarehouseCapacity,
    // 日志
    fetchLogs
  }
})
