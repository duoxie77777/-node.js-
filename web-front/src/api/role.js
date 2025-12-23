import request from '@/utils/request';

// 获取角色列表
export function getRoleList() {
  return request.get('/role');
}

// 获取角色详情
export function getRoleById(id) {
  return request.get(`/role/${id}`);
}

// 根据角色编码获取角色
export function getRoleByCode(code) {
  return request.get(`/role/code/${code}`);
}

// 创建角色
export function createRole(data) {
  return request.post('/role', data);
}

// 更新角色
export function updateRole(id, data) {
  return request.put(`/role/${id}`, data);
}

// 更新角色权限
export function updateRolePermissions(id, data) {
  return request.put(`/role/${id}/permissions`, data);
}

// 删除角色
export function deleteRole(id) {
  return request.delete(`/role/${id}`);
}
