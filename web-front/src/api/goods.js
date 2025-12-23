import request from '@/utils/request';

// 货物列表
export function getGoodsList(params) {
  return request.get('/goods', { params });
}

// 货物详情
export function getGoodsById(id) {
  return request.get(`/goods/${id}`);
}

// 创建货物
export function createGoods(data) {
  return request.post('/goods', data);
}

// 更新货物
export function updateGoods(id, data) {
  return request.put(`/goods/${id}`, data);
}

// 删除货物
export function deleteGoods(id) {
  return request.delete(`/goods/${id}`);
}

// 分类列表
export function getCategoryList() {
  return request.get('/category');
}

// 分类详情
export function getCategoryById(id) {
  return request.get(`/category/${id}`);
}

// 创建分类
export function createCategory(data) {
  return request.post('/category', data);
}

// 更新分类
export function updateCategory(id, data) {
  return request.put(`/category/${id}`, data);
}

// 删除分类
export function deleteCategory(id) {
  return request.delete(`/category/${id}`);
}
