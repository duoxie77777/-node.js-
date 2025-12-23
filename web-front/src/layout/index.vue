<template>
  <el-container class="layout-container">
    <!-- 侧边栏 -->
    <el-aside :width="isCollapse ? '64px' : '220px'" class="layout-aside">
      <div class="logo-container">
        <el-icon class="logo-icon"><Box /></el-icon>
        <span v-show="!isCollapse" class="logo-text">仓库管理系统</span>
      </div>
      <el-scrollbar>
        <el-menu
          :default-active="activeMenu"
          :collapse="isCollapse"
          :collapse-transition="false"
          router
          background-color="#304156"
          text-color="#bfcbd9"
          active-text-color="#409EFF"
        >
          <el-menu-item index="/dashboard" v-if="userStore.hasMenuPermission('dashboard')">
            <el-icon><Odometer /></el-icon>
            <template #title>仪表盘</template>
          </el-menu-item>

          <el-sub-menu index="goods" v-if="userStore.hasMenuPermission('goods')">
            <template #title>
              <el-icon><Box /></el-icon>
              <span>货物管理</span>
            </template>
            <el-menu-item index="/goods/list">货物列表</el-menu-item>
            <el-menu-item index="/goods/category">货物分类</el-menu-item>
          </el-sub-menu>

          <el-sub-menu index="inventory" v-if="userStore.hasMenuPermission('inventory')">
            <template #title>
              <el-icon><Files /></el-icon>
              <span>库存管理</span>
            </template>
            <el-menu-item index="/inventory/list">库存查询</el-menu-item>
            <el-menu-item index="/inventory/warning">库存预警</el-menu-item>
            <el-menu-item index="/inventory/check">库存盘点</el-menu-item>
          </el-sub-menu>

          <el-sub-menu index="inbound" v-if="userStore.hasMenuPermission('inbound')">
            <template #title>
              <el-icon><Download /></el-icon>
              <span>入库管理</span>
            </template>
            <el-menu-item index="/inbound/create">入库登记</el-menu-item>
            <el-menu-item index="/inbound/list">入库记录</el-menu-item>
          </el-sub-menu>

          <el-sub-menu index="outbound" v-if="userStore.hasMenuPermission('outbound')">
            <template #title>
              <el-icon><Upload /></el-icon>
              <span>出库管理</span>
            </template>
            <el-menu-item index="/outbound/create">出库登记</el-menu-item>
            <el-menu-item index="/outbound/list">出库记录</el-menu-item>
          </el-sub-menu>

          <el-sub-menu index="warehouse" v-if="userStore.hasMenuPermission('warehouse')">
            <template #title>
              <el-icon><House /></el-icon>
              <span>仓库管理</span>
            </template>
            <el-menu-item index="/warehouse/list">仓库列表</el-menu-item>
            <el-menu-item index="/warehouse/location">库位管理</el-menu-item>
          </el-sub-menu>

          <el-menu-item index="/supplier" v-if="userStore.hasMenuPermission('supplier')">
            <el-icon><Van /></el-icon>
            <template #title>供应商管理</template>
          </el-menu-item>

          <el-menu-item index="/customer" v-if="userStore.hasMenuPermission('customer')">
            <el-icon><User /></el-icon>
            <template #title>客户管理</template>
          </el-menu-item>

          <el-sub-menu index="report" v-if="userStore.hasMenuPermission('report')">
            <template #title>
              <el-icon><DataAnalysis /></el-icon>
              <span>报表统计</span>
            </template>
            <el-menu-item index="/report/inbound">入库统计</el-menu-item>
            <el-menu-item index="/report/outbound">出库统计</el-menu-item>
            <el-menu-item index="/report/inventory">库存统计</el-menu-item>
          </el-sub-menu>

          <el-sub-menu index="system" v-if="userStore.hasMenuPermission('system')">
            <template #title>
              <el-icon><Setting /></el-icon>
              <span>系统管理</span>
            </template>
            <el-menu-item index="/system/user">用户管理</el-menu-item>
            <el-menu-item index="/system/role">角色管理</el-menu-item>
          </el-sub-menu>
        </el-menu>
      </el-scrollbar>
    </el-aside>

    <el-container class="main-container">
      <!-- 顶部导航 -->
      <el-header class="layout-header">
        <div class="header-left">
          <el-icon class="collapse-btn" @click="toggleCollapse">
            <Fold v-if="!isCollapse" />
            <Expand v-else />
          </el-icon>
          <el-breadcrumb separator="/">
            <el-breadcrumb-item :to="{ path: '/dashboard' }">首页</el-breadcrumb-item>
            <el-breadcrumb-item v-for="item in breadcrumbs" :key="item.path">
              {{ item.title }}
            </el-breadcrumb-item>
          </el-breadcrumb>
        </div>
        <div class="header-right">
          <el-tooltip content="全屏" placement="bottom">
            <el-icon class="header-icon" @click="toggleFullscreen">
              <FullScreen />
            </el-icon>
          </el-tooltip>
          <el-dropdown @command="handleCommand">
            <div class="user-info">
              <el-avatar :size="32" class="user-avatar">
                {{ userStore.userInfo?.realName?.charAt(0) || 'U' }}
              </el-avatar>
              <span class="user-name">{{ userStore.userInfo?.realName || '用户' }}</span>
              <el-icon><ArrowDown /></el-icon>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="password">
                  <el-icon><Lock /></el-icon>修改密码
                </el-dropdown-item>
                <el-dropdown-item divided command="logout">
                  <el-icon><SwitchButton /></el-icon>退出登录
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>

      <!-- 标签页导航 -->
      <div class="tabs-container">
        <el-tabs
          v-model="activeTab"
          type="card"
          closable
          @tab-remove="removeTab"
          @tab-click="handleTabClick"
        >
          <el-tab-pane
            v-for="tab in visitedTabs"
            :key="tab.path"
            :label="tab.title"
            :name="tab.path"
          />
        </el-tabs>
      </div>

      <!-- 主内容区 -->
      <el-main class="layout-main">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <keep-alive>
              <component :is="Component" />
            </keep-alive>
          </transition>
        </router-view>
      </el-main>
    </el-container>

    <!-- 修改密码弹窗 -->
    <el-dialog v-model="passwordDialogVisible" title="修改密码" width="400px">
      <el-form ref="passwordFormRef" :model="passwordForm" :rules="passwordRules" label-width="80px">
        <el-form-item label="原密码" prop="oldPassword">
          <el-input v-model="passwordForm.oldPassword" type="password" show-password placeholder="请输入原密码" />
        </el-form-item>
        <el-form-item label="新密码" prop="newPassword">
          <el-input v-model="passwordForm.newPassword" type="password" show-password placeholder="请输入新密码" />
        </el-form-item>
        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input v-model="passwordForm.confirmPassword" type="password" show-password placeholder="请再次输入新密码" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="passwordDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="passwordLoading" @click="handleChangePassword">确定</el-button>
      </template>
    </el-dialog>
  </el-container>
</template>

<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { ElMessage, ElMessageBox } from 'element-plus'
import { changePassword } from '@/api/user'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const isCollapse = ref(false)
const visitedTabs = ref([{ path: '/dashboard', title: '仪表盘' }])
const activeTab = ref('/dashboard')

// 修改密码相关
const passwordDialogVisible = ref(false)
const passwordLoading = ref(false)
const passwordFormRef = ref(null)
const passwordForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const validateConfirmPassword = (rule, value, callback) => {
  if (value !== passwordForm.newPassword) {
    callback(new Error('两次输入的密码不一致'))
  } else {
    callback()
  }
}

const passwordRules = {
  oldPassword: [
    { required: true, message: '请输入原密码', trigger: 'blur' }
  ],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能少于6位', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请再次输入新密码', trigger: 'blur' },
    { validator: validateConfirmPassword, trigger: 'blur' }
  ]
}

const activeMenu = computed(() => route.path)

const breadcrumbs = computed(() => {
  const matched = route.matched.filter(item => item.meta && item.meta.title)
  return matched.slice(1).map(item => ({
    path: item.path,
    title: item.meta.title
  }))
})

// 监听路由变化，添加标签页
watch(
  () => route.path,
  (newPath) => {
    activeTab.value = newPath
    const title = route.meta.title || '未知页面'
    const exists = visitedTabs.value.find(tab => tab.path === newPath)
    if (!exists && newPath !== '/login') {
      visitedTabs.value.push({ path: newPath, title })
    }
  },
  { immediate: true }
)

function toggleCollapse() {
  isCollapse.value = !isCollapse.value
}

function toggleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen()
  } else {
    document.exitFullscreen()
  }
}

function handleTabClick(tab) {
  router.push(tab.props.name)
}

function removeTab(targetPath) {
  if (visitedTabs.value.length === 1) {
    ElMessage.warning('至少保留一个标签页')
    return
  }
  
  const index = visitedTabs.value.findIndex(tab => tab.path === targetPath)
  visitedTabs.value.splice(index, 1)
  
  if (activeTab.value === targetPath) {
    const nextTab = visitedTabs.value[index] || visitedTabs.value[index - 1]
    router.push(nextTab.path)
  }
}

function handleCommand(command) {
  if (command === 'password') {
    passwordForm.oldPassword = ''
    passwordForm.newPassword = ''
    passwordForm.confirmPassword = ''
    passwordDialogVisible.value = true
  } else if (command === 'logout') {
    ElMessageBox.confirm('确定要退出登录吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }).then(() => {
      userStore.logout()
      router.push('/login')
      ElMessage.success('已退出登录')
    }).catch(() => {})
  }
}

async function handleChangePassword() {
  if (!passwordFormRef.value) return
  
  await passwordFormRef.value.validate(async (valid) => {
    if (!valid) return
    
    passwordLoading.value = true
    try {
      await changePassword({
        oldPassword: passwordForm.oldPassword,
        newPassword: passwordForm.newPassword
      })
      ElMessage.success('密码修改成功，请重新登录')
      passwordDialogVisible.value = false
      userStore.logout()
      router.push('/login')
    } catch (error) {
      ElMessage.error(error.message || '密码修改失败')
    } finally {
      passwordLoading.value = false
    }
  })
}
</script>

<style scoped>
.layout-container {
  height: 100vh;
  width: 100%;
}

.layout-aside {
  background-color: #304156;
  transition: width 0.3s;
  overflow: hidden;
}

.logo-container {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 16px;
  background-color: #263445;
}

.logo-icon {
  font-size: 28px;
  color: #409EFF;
}

.logo-text {
  font-size: 16px;
  font-weight: bold;
  color: #fff;
  margin-left: 10px;
  white-space: nowrap;
}

.el-menu {
  border-right: none;
}

.main-container {
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.layout-header {
  height: 60px;
  background-color: #fff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
}

.header-left {
  display: flex;
  align-items: center;
}

.collapse-btn {
  font-size: 20px;
  cursor: pointer;
  margin-right: 20px;
  color: #606266;
}

.collapse-btn:hover {
  color: #409EFF;
}

.header-right {
  display: flex;
  align-items: center;
}

.header-icon {
  font-size: 18px;
  cursor: pointer;
  margin-right: 20px;
  color: #606266;
}

.header-icon:hover {
  color: #409EFF;
}

.user-info {
  display: flex;
  align-items: center;
  cursor: pointer;
}

.user-avatar {
  background-color: #409EFF;
  color: #fff;
}

.user-name {
  margin: 0 8px;
  font-size: 14px;
  color: #606266;
}

.tabs-container {
  background-color: #fff;
  padding: 0 10px;
  border-bottom: 1px solid #e4e7ed;
}

.tabs-container :deep(.el-tabs__header) {
  margin: 0;
}

.tabs-container :deep(.el-tabs__item) {
  height: 36px;
  line-height: 36px;
}

.layout-main {
  background-color: #f5f7fa;
  padding: 20px;
  overflow-y: auto;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
