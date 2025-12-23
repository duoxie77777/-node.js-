import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores/user'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/login/index.vue'),
    meta: { title: '登录', requiresAuth: false }
  },

  {
    path: '/',
    component: () => import('@/layout/index.vue'),
    redirect: '/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/dashboard/index.vue'),
        meta: { title: '仪表盘', icon: 'Odometer', requiresAuth: true }
      },
      // 货物管理
      {
        path: 'goods',
        name: 'Goods',
        redirect: '/goods/list',
        meta: { title: '货物管理', icon: 'Box' },
        children: [
          {
            path: 'list',
            name: 'GoodsList',
            component: () => import('@/views/goods/list.vue'),
            meta: { title: '货物列表', requiresAuth: true }
          },
          {
            path: 'category',
            name: 'GoodsCategory',
            component: () => import('@/views/goods/category.vue'),
            meta: { title: '货物分类', requiresAuth: true }
          }
        ]
      },
      // 库存管理
      {
        path: 'inventory',
        name: 'Inventory',
        redirect: '/inventory/list',
        meta: { title: '库存管理', icon: 'Files' },
        children: [
          {
            path: 'list',
            name: 'InventoryList',
            component: () => import('@/views/inventory/list.vue'),
            meta: { title: '库存查询', requiresAuth: true }
          },
          {
            path: 'warning',
            name: 'InventoryWarning',
            component: () => import('@/views/inventory/warning.vue'),
            meta: { title: '库存预警', requiresAuth: true }
          },
          {
            path: 'check',
            name: 'InventoryCheck',
            component: () => import('@/views/inventory/check.vue'),
            meta: { title: '库存盘点', requiresAuth: true }
          }
        ]
      },
      // 入库管理
      {
        path: 'inbound',
        name: 'Inbound',
        redirect: '/inbound/create',
        meta: { title: '入库管理', icon: 'Download' },
        children: [
          {
            path: 'create',
            name: 'InboundCreate',
            component: () => import('@/views/inbound/create.vue'),
            meta: { title: '入库登记', requiresAuth: true }
          },
          {
            path: 'list',
            name: 'InboundList',
            component: () => import('@/views/inbound/list.vue'),
            meta: { title: '入库记录', requiresAuth: true }
          }
        ]
      },
      // 出库管理
      {
        path: 'outbound',
        name: 'Outbound',
        redirect: '/outbound/create',
        meta: { title: '出库管理', icon: 'Upload' },
        children: [
          {
            path: 'create',
            name: 'OutboundCreate',
            component: () => import('@/views/outbound/create.vue'),
            meta: { title: '出库登记', requiresAuth: true }
          },
          {
            path: 'list',
            name: 'OutboundList',
            component: () => import('@/views/outbound/list.vue'),
            meta: { title: '出库记录', requiresAuth: true }
          }
        ]
      },
      // 仓库管理
      {
        path: 'warehouse',
        name: 'Warehouse',
        redirect: '/warehouse/list',
        meta: { title: '仓库管理', icon: 'House' },
        children: [
          {
            path: 'list',
            name: 'WarehouseList',
            component: () => import('@/views/warehouse/list.vue'),
            meta: { title: '仓库列表', requiresAuth: true }
          },
          {
            path: 'location',
            name: 'WarehouseLocation',
            component: () => import('@/views/warehouse/location.vue'),
            meta: { title: '库位管理', requiresAuth: true }
          }
        ]
      },
      // 供应商管理
      {
        path: 'supplier',
        name: 'Supplier',
        component: () => import('@/views/supplier/index.vue'),
        meta: { title: '供应商管理', icon: 'Van', requiresAuth: true }
      },
      // 客户管理
      {
        path: 'customer',
        name: 'Customer',
        component: () => import('@/views/customer/index.vue'),
        meta: { title: '客户管理', icon: 'User', requiresAuth: true }
      },
      // 报表统计
      {
        path: 'report',
        name: 'Report',
        redirect: '/report/inbound',
        meta: { title: '报表统计', icon: 'DataAnalysis' },
        children: [
          {
            path: 'inbound',
            name: 'ReportInbound',
            component: () => import('@/views/report/inbound.vue'),
            meta: { title: '入库统计', requiresAuth: true }
          },
          {
            path: 'outbound',
            name: 'ReportOutbound',
            component: () => import('@/views/report/outbound.vue'),
            meta: { title: '出库统计', requiresAuth: true }
          },
          {
            path: 'inventory',
            name: 'ReportInventory',
            component: () => import('@/views/report/inventory.vue'),
            meta: { title: '库存统计', requiresAuth: true }
          }
        ]
      },
      // 系统管理
      {
        path: 'system',
        name: 'System',
        redirect: '/system/user',
        meta: { title: '系统管理', icon: 'Setting' },
        children: [
          {
            path: 'user',
            name: 'SystemUser',
            component: () => import('@/views/system/user.vue'),
            meta: { title: '用户管理', requiresAuth: true }
          },
          {
            path: 'role',
            name: 'SystemRole',
            component: () => import('@/views/system/role.vue'),
            meta: { title: '角色管理', requiresAuth: true }
          }
        ]
      }
    ]
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('@/views/error/404.vue'),
    meta: { title: '404', requiresAuth: false }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫
router.beforeEach((to, from, next) => {
  document.title = `${to.meta.title || '仓库管理系统'} - WMS`
  
  const userStore = useUserStore()
  
  // 未登录时，需要登录的页面跳转到登录页
  if (to.meta.requiresAuth && !userStore.isLoggedIn) {
    next('/login')
    return
  }
  
  // 已登录时，访问登录页面跳转到首页
  if (to.path === '/login' && userStore.isLoggedIn) {
    next('/dashboard')
    return
  }
  
  // 检查路由权限
  if (userStore.isLoggedIn && to.meta.requiresAuth) {
    if (!userStore.hasRoutePermission(to.path)) {
      // 没有权限，跳转到首页
      next('/dashboard')
      return
    }
  }
  
  next()
})

export default router
