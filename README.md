# 仓库管理系统

基于 Vue3 + Midway.js 的仓库管理系统

## 技术栈

- **前端**：Vue3 + Element Plus + Pinia + Vue Router
- **后端**：Midway.js + TypeORM
- **数据库**：MySQL

## 功能特性

- 📊 仪表盘数据统计
- 📦 货物管理（入库/出库）
- 🏠 仓库管理
- 👥 用户管理
- 🔐 角色权限管理
- ⚠️ 库存预警

## 项目截图

### 首页
![首页](./项目截图/首页.png)

### 统计
![统计](./项目截图/统计.png)

### 入库管理
![入库管理](./项目截图/入库.png)

### 仓库管理
![仓库管理](./项目截图/仓库.png)

### 权限管理
![权限管理](./项目截图/权限.png)

### 库存预警
![库存预警](./项目截图/预警.png)

## 安装运行

### 1. 导入数据库

将 `database/warehouse_db.sql` 导入到 MySQL 数据库

### 2. 启动后端

```bash
cd web-back
npm install
npm run dev
```

### 3. 启动前端

```bash
cd web-front
npm install
npm run dev
```

## 项目结构

```
├── database/          # 数据库文件
├── web-back/          # 后端代码 (Midway.js)
├── web-front/         # 前端代码 (Vue3)
└── 项目截图/          # 项目截图
```
