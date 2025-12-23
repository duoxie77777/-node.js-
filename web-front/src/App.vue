<template>
  <router-view />
</template>

<script setup>
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: 'Helvetica Neue', Helvetica, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', '微软雅黑', Arial, sans-serif;
  background-color: #f5f7fa;
}

#app {
  width: 100%;
  height: 100vh;
}

/* 统一颜色方案 - 简洁大方，无渐变 */
:root {
  --primary-color: #409eff;
  --success-color: #67c23a;
  --warning-color: #e6a23c;
  --danger-color: #f56c6c;
  --info-color: #909399;
  --text-primary: #303133;
  --text-regular: #606266;
  --text-secondary: #909399;
  --border-color: #dcdfe6;
  --bg-color: #ffffff;
  --bg-page: #f5f7fa;
}

/* 卡片样式统一 */
.el-card {
  border: 1px solid #e4e7ed;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

/* 按钮样式统一 */
.el-button--primary {
  background-color: #409eff;
  border-color: #409eff;
}

.el-button--primary:hover {
  background-color: #66b1ff;
  border-color: #66b1ff;
}

/* 表格样式统一 */
.el-table {
  border: 1px solid #ebeef5;
}

.el-table th {
  background-color: #fafafa;
  color: #303133;
}

/* 输入框样式统一 */
.el-input__inner {
  border-color: #dcdfe6;
}

.el-input__inner:focus {
  border-color: #409eff;
}
</style>

