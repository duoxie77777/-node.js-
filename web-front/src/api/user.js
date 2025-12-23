import request from '@/utils/request';

// 登录
export function login(data) {
  return request.post('/login', data);
}

// 注册
export function register(data) {
  return request.post('/register', data);
}

// 获取用户列表
export function getUserList(params) {
  return request.get('/user', { params });
}

// 获取用户详情
export function getUserById(id) {
  return request.get(`/user/${id}`);
}

// 创建用户
export function createUser(data) {
  return request.post('/user', data);
}

// 更新用户
export function updateUser(id, data) {
  return request.put(`/user/${id}`, data);
}

// 删除用户
export function deleteUser(id) {
  return request.delete(`/user/${id}`);
}

// 重置密码
export function resetPassword(id) {
  return request.put(`/user/${id}/reset-password`);
}

// 修改密码
export function changePassword(data) {
  return request.put('/user/change-password', data);
}
