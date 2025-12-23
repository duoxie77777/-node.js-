import request from '@/utils/request';

// 仓库列表
export function getWarehouseList(params) {
  return request.get('/warehouse', { params });
}

// 仓库详情
export function getWarehouseById(id) {
  return request.get(`/warehouse/${id}`);
}

// 创建仓库
export function createWarehouse(data) {
  return request.post('/warehouse', data);
}

// 更新仓库
export function updateWarehouse(id, data) {
  return request.put(`/warehouse/${id}`, data);
}

// 删除仓库
export function deleteWarehouse(id) {
  return request.delete(`/warehouse/${id}`);
}

// 库位列表
export function getLocationList(params) {
  return request.get('/location', { params });
}

// 库位详情
export function getLocationById(id) {
  return request.get(`/location/${id}`);
}

// 创建库位
export function createLocation(data) {
  return request.post('/location', data);
}

// 更新库位
export function updateLocation(id, data) {
  return request.put(`/location/${id}`, data);
}

// 删除库位
export function deleteLocation(id) {
  return request.delete(`/location/${id}`);
}
