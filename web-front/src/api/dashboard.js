import request from '@/utils/request';

// 获取统计数据
export function getStats() {
  return request.get('/dashboard/stats');
}

// 获取图表数据
export function getChartData(type = 'week') {
  return request.get('/dashboard/chart', { params: { type } });
}

// 获取库存分类分布
export function getCategoryDistribution() {
  return request.get('/dashboard/category-distribution');
}

// 获取仓库容量使用情况
export function getWarehouseCapacity() {
  return request.get('/dashboard/warehouse-capacity');
}
