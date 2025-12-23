import request from '@/utils/request';

// 库存列表
export function getInventoryList(params) {
  return request.get('/inventory', { params });
}

// 库存预警
export function getInventoryWarning() {
  return request.get('/inventory/warning');
}

// 库存调整
export function adjustInventory(id, data) {
  return request.put(`/inventory/${id}/adjust`, data);
}

// 盘点列表
export function getCheckList(params) {
  return request.get('/inventory/check', { params });
}

// 创建盘点
export function createCheck(data) {
  return request.post('/inventory/check', data);
}

// 更新盘点
export function updateCheck(id, data) {
  return request.put(`/inventory/check/${id}`, data);
}
