import request from '@/utils/request';

// 供应商列表
export function getSupplierList(params) {
  return request.get('/supplier', { params });
}

// 供应商详情
export function getSupplierById(id) {
  return request.get(`/supplier/${id}`);
}

// 创建供应商
export function createSupplier(data) {
  return request.post('/supplier', data);
}

// 更新供应商
export function updateSupplier(id, data) {
  return request.put(`/supplier/${id}`, data);
}

// 删除供应商
export function deleteSupplier(id) {
  return request.delete(`/supplier/${id}`);
}

// 客户列表
export function getCustomerList(params) {
  return request.get('/customer', { params });
}

// 客户详情
export function getCustomerById(id) {
  return request.get(`/customer/${id}`);
}

// 创建客户
export function createCustomer(data) {
  return request.post('/customer', data);
}

// 更新客户
export function updateCustomer(id, data) {
  return request.put(`/customer/${id}`, data);
}

// 删除客户
export function deleteCustomer(id) {
  return request.delete(`/customer/${id}`);
}
