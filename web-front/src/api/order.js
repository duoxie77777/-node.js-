import request from '@/utils/request';

// 入库单列表
export function getInboundList(params) {
  return request.get('/inbound', { params });
}

// 入库单详情
export function getInboundById(id) {
  return request.get(`/inbound/${id}`);
}

// 创建入库单
export function createInbound(data) {
  return request.post('/inbound', data);
}

// 更新入库单状态
export function updateInboundStatus(id, status) {
  return request.put(`/inbound/${id}/status`, { status });
}

// 出库单列表
export function getOutboundList(params) {
  return request.get('/outbound', { params });
}

// 出库单详情
export function getOutboundById(id) {
  return request.get(`/outbound/${id}`);
}

// 创建出库单
export function createOutbound(data) {
  return request.post('/outbound', data);
}

// 更新出库单状态
export function updateOutboundStatus(id, status) {
  return request.put(`/outbound/${id}/status`, { status });
}
