import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { login as loginApi, register as registerApi } from '@/api/user'
import { getRoleByCode } from '@/api/role'

// 默认权限配置（当无法从后端获取时使用）
const defaultPermissions = {
  admin: {
    menus: ['dashboard', 'goods', 'inventory', 'inbound', 'outbound', 'warehouse', 'supplier', 'customer', 'report', 'system'],
    routes: ['/dashboard', '/goods/list', '/goods/category', '/inventory/list', '/inventory/warning', '/inventory/check', '/inbound/create', '/inbound/list', '/outbound/create', '/outbound/list', '/warehouse/list', '/warehouse/location', '/supplier', '/customer', '/report/inbound', '/report/outbound', '/report/inventory', '/system/user', '/system/role', '/system/log']
  },
  warehouse: {
    menus: ['dashboard', 'goods', 'inventory', 'inbound', 'outbound', 'warehouse', 'supplier', 'customer', 'report'],
    routes: ['/dashboard', '/goods/list', '/goods/category', '/inventory/list', '/inventory/warning', '/inventory/check', '/inbound/create', '/inbound/list', '/outbound/create', '/outbound/list', '/warehouse/list', '/warehouse/location', '/supplier', '/customer', '/report/inbound', '/report/outbound', '/report/inventory']
  },
  operator: {
    menus: ['dashboard', 'inventory', 'inbound', 'outbound'],
    routes: ['/dashboard', '/inventory/list', '/inbound/create', '/inbound/list', '/outbound/create', '/outbound/list']
  }
}

export const useUserStore = defineStore('user', () => {
  const userInfo = ref(null)
  const token = ref('')
  const rolePermissions = ref(null) // 从后端获取的角色权限

  const isLoggedIn = computed(() => !!token.value)
  const username = computed(() => userInfo.value?.username || '')
  const role = computed(() => userInfo.value?.role || '')
  
  // 获取当前用户的权限配置
  const permissions = computed(() => {
    // 优先使用从后端获取的权限
    if (rolePermissions.value) {
      return rolePermissions.value
    }
    // 否则使用默认权限
    const userRole = userInfo.value?.role || 'operator'
    return defaultPermissions[userRole] || defaultPermissions.operator
  })
  
  // 获取允许访问的菜单
  const allowedMenus = computed(() => permissions.value.menus || [])
  
  // 获取允许访问的路由
  const allowedRoutes = computed(() => permissions.value.routes || [])

  // 检查是否有菜单权限
  function hasMenuPermission(menuKey) {
    return allowedMenus.value.includes(menuKey)
  }
  
  // 检查是否有路由权限
  function hasRoutePermission(path) {
    // 公共路由始终允许
    const publicRoutes = ['/login', '/register', '/404']
    if (publicRoutes.includes(path)) return true
    
    // 检查是否在允许的路由列表中
    return allowedRoutes.value.some(route => {
      return path === route || path.startsWith(route + '/')
    })
  }

  // 从后端加载角色权限
  async function loadRolePermissions() {
    const userRole = userInfo.value?.role
    if (!userRole) return
    
    try {
      const res = await getRoleByCode(userRole)
      if (res) {
        rolePermissions.value = {
          menus: res.menus || [],
          routes: res.routes || []
        }
        // 保存到 localStorage
        localStorage.setItem('rolePermissions', JSON.stringify(rolePermissions.value))
      }
    } catch (e) {
      console.error('加载角色权限失败', e)
      // 使用默认权限
      rolePermissions.value = null
    }
  }

  // 初始化用户状态
  function initUser() {
    const savedToken = localStorage.getItem('token')
    const savedUserInfo = localStorage.getItem('userInfo')
    const savedPermissions = localStorage.getItem('rolePermissions')
    
    if (savedToken) {
      token.value = savedToken
    }
    if (savedUserInfo) {
      try {
        userInfo.value = JSON.parse(savedUserInfo)
      } catch (e) {
        userInfo.value = null
      }
    }
    if (savedPermissions) {
      try {
        rolePermissions.value = JSON.parse(savedPermissions)
      } catch (e) {
        rolePermissions.value = null
      }
    }
    
    // 如果已登录但没有权限数据，从后端加载
    if (token.value && userInfo.value && !rolePermissions.value) {
      loadRolePermissions()
    }
  }

  // 登录
  async function login(loginData) {
    const res = await loginApi(loginData)
    token.value = res.token
    userInfo.value = res.userInfo
    localStorage.setItem('token', res.token)
    localStorage.setItem('userInfo', JSON.stringify(res.userInfo))
    
    // 登录后加载角色权限
    await loadRolePermissions()
    
    return res
  }

  // 注册
  async function register(registerData) {
    return await registerApi(registerData)
  }

  // 退出登录
  function logout() {
    token.value = ''
    userInfo.value = null
    rolePermissions.value = null
    localStorage.removeItem('token')
    localStorage.removeItem('userInfo')
    localStorage.removeItem('rolePermissions')
  }

  // 更新用户信息
  function updateUserInfo(data) {
    userInfo.value = { ...userInfo.value, ...data }
    localStorage.setItem('userInfo', JSON.stringify(userInfo.value))
  }

  // 刷新权限（当角色权限被修改时调用）
  async function refreshPermissions() {
    await loadRolePermissions()
  }

  return {
    userInfo,
    token,
    isLoggedIn,
    username,
    role,
    permissions,
    allowedMenus,
    allowedRoutes,
    hasMenuPermission,
    hasRoutePermission,
    initUser,
    login,
    register,
    logout,
    updateUserInfo,
    refreshPermissions,
    loadRolePermissions
  }
})
