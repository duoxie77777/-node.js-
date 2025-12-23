-- ========================================
-- 仓库管理系统数据库 - MySQL
-- ========================================

CREATE DATABASE IF NOT EXISTS warehouse_db DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE warehouse_db;

-- 用户表
CREATE TABLE `sys_user` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `username` VARCHAR(50) NOT NULL COMMENT '用户名',
  `password` VARCHAR(255) NOT NULL COMMENT '密码',
  `real_name` VARCHAR(50) DEFAULT NULL COMMENT '真实姓名',
  `email` VARCHAR(100) DEFAULT NULL COMMENT '邮箱',
  `phone` VARCHAR(20) DEFAULT NULL COMMENT '手机号',
  `avatar` VARCHAR(255) DEFAULT NULL COMMENT '头像',
  `role` VARCHAR(20) DEFAULT 'operator' COMMENT '角色: admin/warehouse/operator',
  `status` TINYINT DEFAULT 1 COMMENT '状态: 1启用 0禁用',
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

-- 操作日志表
CREATE TABLE `sys_log` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `user_id` INT DEFAULT NULL,
  `username` VARCHAR(50) DEFAULT NULL,
  `module` VARCHAR(50) DEFAULT NULL COMMENT '模块',
  `action` VARCHAR(100) DEFAULT NULL COMMENT '操作',
  `content` TEXT DEFAULT NULL COMMENT '内容',
  `ip` VARCHAR(50) DEFAULT NULL,
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='操作日志表';

-- 仓库表
CREATE TABLE `wms_warehouse` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `warehouse_code` VARCHAR(50) NOT NULL COMMENT '仓库编码',
  `warehouse_name` VARCHAR(100) NOT NULL COMMENT '仓库名称',
  `warehouse_type` VARCHAR(50) DEFAULT NULL COMMENT '类型',
  `address` VARCHAR(255) DEFAULT NULL COMMENT '地址',
  `area` DECIMAL(10,2) DEFAULT NULL COMMENT '面积',
  `capacity` INT DEFAULT NULL COMMENT '容量',
  `manager` VARCHAR(50) DEFAULT NULL COMMENT '负责人',
  `phone` VARCHAR(20) DEFAULT NULL,
  `status` TINYINT DEFAULT 1,
  `remark` VARCHAR(255) DEFAULT NULL,
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_code` (`warehouse_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='仓库表';

-- 库位表
CREATE TABLE `wms_location` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `warehouse_id` INT NOT NULL COMMENT '仓库ID',
  `location_code` VARCHAR(50) NOT NULL COMMENT '库位编码',
  `location_name` VARCHAR(100) DEFAULT NULL COMMENT '库位名称',
  `area` VARCHAR(50) DEFAULT NULL COMMENT '区域',
  `row_num` VARCHAR(10) DEFAULT NULL COMMENT '排',
  `column_num` VARCHAR(10) DEFAULT NULL COMMENT '列',
  `layer_num` VARCHAR(10) DEFAULT NULL COMMENT '层',
  `capacity` INT DEFAULT NULL,
  `status` TINYINT DEFAULT 1 COMMENT '1空闲 2占用 0禁用',
  `remark` VARCHAR(255) DEFAULT NULL,
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_code` (`location_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='库位表';

-- 货物分类表
CREATE TABLE `wms_category` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `category_code` VARCHAR(50) NOT NULL,
  `category_name` VARCHAR(100) NOT NULL,
  `parent_id` INT DEFAULT 0,
  `sort` INT DEFAULT 0,
  `status` TINYINT DEFAULT 1,
  `remark` VARCHAR(255) DEFAULT NULL,
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_code` (`category_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='货物分类表';

-- 货物表
CREATE TABLE `wms_goods` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `goods_code` VARCHAR(50) NOT NULL COMMENT '货物编码',
  `goods_name` VARCHAR(100) NOT NULL COMMENT '货物名称',
  `category_id` INT DEFAULT NULL COMMENT '分类ID',
  `brand` VARCHAR(50) DEFAULT NULL COMMENT '品牌',
  `model` VARCHAR(50) DEFAULT NULL COMMENT '规格型号',
  `unit` VARCHAR(20) DEFAULT NULL COMMENT '单位',
  `barcode` VARCHAR(50) DEFAULT NULL COMMENT '条形码',
  `price` DECIMAL(10,2) DEFAULT 0.00 COMMENT '单价',
  `cost_price` DECIMAL(10,2) DEFAULT 0.00 COMMENT '成本价',
  `min_stock` INT DEFAULT 0 COMMENT '最低库存',
  `max_stock` INT DEFAULT 0 COMMENT '最高库存',
  `image` VARCHAR(255) DEFAULT NULL,
  `description` TEXT DEFAULT NULL,
  `status` TINYINT DEFAULT 1,
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_code` (`goods_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='货物表';

-- 库存表
CREATE TABLE `wms_inventory` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `goods_id` INT NOT NULL COMMENT '货物ID',
  `warehouse_id` INT NOT NULL COMMENT '仓库ID',
  `location_id` INT DEFAULT NULL COMMENT '库位ID',
  `quantity` INT DEFAULT 0 COMMENT '数量',
  `available_qty` INT DEFAULT 0 COMMENT '可用数量',
  `locked_qty` INT DEFAULT 0 COMMENT '锁定数量',
  `batch_no` VARCHAR(50) DEFAULT NULL COMMENT '批次号',
  `production_date` DATE DEFAULT NULL,
  `expiry_date` DATE DEFAULT NULL,
  `cost_price` DECIMAL(10,2) DEFAULT 0.00,
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='库存表';

-- 供应商表
CREATE TABLE `wms_supplier` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `supplier_code` VARCHAR(50) NOT NULL,
  `supplier_name` VARCHAR(100) NOT NULL,
  `contact` VARCHAR(50) DEFAULT NULL COMMENT '联系人',
  `phone` VARCHAR(20) DEFAULT NULL,
  `email` VARCHAR(100) DEFAULT NULL,
  `address` VARCHAR(255) DEFAULT NULL,
  `level` VARCHAR(10) DEFAULT 'B' COMMENT '等级A/B/C',
  `status` TINYINT DEFAULT 1,
  `remark` VARCHAR(255) DEFAULT NULL,
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_code` (`supplier_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='供应商表';

-- 客户表
CREATE TABLE `wms_customer` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `customer_code` VARCHAR(50) NOT NULL,
  `customer_name` VARCHAR(100) NOT NULL,
  `customer_type` VARCHAR(20) DEFAULT 'enterprise' COMMENT 'enterprise/personal',
  `contact` VARCHAR(50) DEFAULT NULL,
  `phone` VARCHAR(20) DEFAULT NULL,
  `email` VARCHAR(100) DEFAULT NULL,
  `address` VARCHAR(255) DEFAULT NULL,
  `level` VARCHAR(10) DEFAULT 'normal' COMMENT 'vip/normal',
  `status` TINYINT DEFAULT 1,
  `remark` VARCHAR(255) DEFAULT NULL,
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_code` (`customer_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='客户表';

-- 入库单表
CREATE TABLE `wms_inbound_order` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `order_no` VARCHAR(50) NOT NULL COMMENT '入库单号',
  `order_type` VARCHAR(20) DEFAULT 'purchase' COMMENT 'purchase/return/transfer/other',
  `supplier_id` INT DEFAULT NULL,
  `warehouse_id` INT NOT NULL,
  `total_qty` INT DEFAULT 0,
  `total_amount` DECIMAL(12,2) DEFAULT 0.00,
  `status` TINYINT DEFAULT 0 COMMENT '0待审核 1已审核 2已完成 3已取消',
  `operator_id` INT DEFAULT NULL,
  `remark` VARCHAR(255) DEFAULT NULL,
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_order_no` (`order_no`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='入库单表';

-- 入库明细表
CREATE TABLE `wms_inbound_detail` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `order_id` INT NOT NULL,
  `goods_id` INT NOT NULL,
  `location_id` INT DEFAULT NULL,
  `quantity` INT DEFAULT 0,
  `price` DECIMAL(10,2) DEFAULT 0.00,
  `amount` DECIMAL(12,2) DEFAULT 0.00,
  `batch_no` VARCHAR(50) DEFAULT NULL,
  `production_date` DATE DEFAULT NULL,
  `expiry_date` DATE DEFAULT NULL,
  `remark` VARCHAR(255) DEFAULT NULL,
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='入库明细表';

-- 出库单表
CREATE TABLE `wms_outbound_order` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `order_no` VARCHAR(50) NOT NULL COMMENT '出库单号',
  `order_type` VARCHAR(20) DEFAULT 'sale' COMMENT 'sale/return/transfer/other',
  `customer_id` INT DEFAULT NULL,
  `warehouse_id` INT NOT NULL,
  `total_qty` INT DEFAULT 0,
  `total_amount` DECIMAL(12,2) DEFAULT 0.00,
  `status` TINYINT DEFAULT 0 COMMENT '0待审核 1已审核 2已完成 3已取消',
  `operator_id` INT DEFAULT NULL,
  `remark` VARCHAR(255) DEFAULT NULL,
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_order_no` (`order_no`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='出库单表';

-- 出库明细表
CREATE TABLE `wms_outbound_detail` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `order_id` INT NOT NULL,
  `goods_id` INT NOT NULL,
  `location_id` INT DEFAULT NULL,
  `quantity` INT DEFAULT 0,
  `price` DECIMAL(10,2) DEFAULT 0.00,
  `amount` DECIMAL(12,2) DEFAULT 0.00,
  `batch_no` VARCHAR(50) DEFAULT NULL,
  `remark` VARCHAR(255) DEFAULT NULL,
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='出库明细表';

-- 库存盘点表
CREATE TABLE `wms_inventory_check` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `check_no` VARCHAR(50) NOT NULL,
  `warehouse_id` INT NOT NULL,
  `check_type` VARCHAR(20) DEFAULT 'all' COMMENT 'all/part',
  `status` TINYINT DEFAULT 0 COMMENT '0待盘点 1盘点中 2已完成',
  `total_items` INT DEFAULT 0,
  `diff_items` INT DEFAULT 0,
  `operator_id` INT DEFAULT NULL,
  `start_time` DATETIME DEFAULT NULL,
  `end_time` DATETIME DEFAULT NULL,
  `remark` VARCHAR(255) DEFAULT NULL,
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_check_no` (`check_no`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='库存盘点表';

-- 盘点明细表
CREATE TABLE `wms_inventory_check_detail` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `check_id` INT NOT NULL,
  `goods_id` INT NOT NULL,
  `location_id` INT DEFAULT NULL,
  `system_qty` INT DEFAULT 0,
  `actual_qty` INT DEFAULT NULL,
  `diff_qty` INT DEFAULT 0,
  `diff_reason` VARCHAR(255) DEFAULT NULL,
  `status` TINYINT DEFAULT 0 COMMENT '0待盘点 1已盘点',
  `check_time` DATETIME DEFAULT NULL,
  `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='盘点明细表';

-- ========================================
-- 初始化数据
-- ========================================

-- 初始化用户 
-- bcrypt hash of '123456': $2a$10$N9qo8uLOickgx2ZMRZoMyeIjZRGdjGj/n3.rL7kL7rIKOlPh0Wqwm
INSERT INTO `sys_user` (`username`, `password`, `real_name`, `role`, `status`) VALUES
('admin', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZRGdjGj/n3.rL7kL7rIKOlPh0Wqwm', '系统管理员', 'admin', 1),
('warehouse', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZRGdjGj/n3.rL7kL7rIKOlPh0Wqwm', '仓库管理员', 'warehouse', 1),
('operator', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZRGdjGj/n3.rL7kL7rIKOlPh0Wqwm', '操作员', 'operator', 1);

-- 初始化仓库
INSERT INTO `wms_warehouse` (`warehouse_code`, `warehouse_name`, `warehouse_type`, `address`, `area`, `capacity`, `manager`, `status`) VALUES
('WH001', '主仓库', '普通仓库', '北京市朝阳区xxx路1号', 5000.00, 10000, '张三', 1),
('WH002', '冷链仓库', '冷链仓库', '北京市海淀区xxx路2号', 2000.00, 5000, '李四', 1);

-- 初始化库位
INSERT INTO `wms_location` (`warehouse_id`, `location_code`, `location_name`, `area`, `row_num`, `column_num`, `layer_num`, `capacity`, `status`) VALUES
(1, 'A-01-01-01', 'A区1排1列1层', 'A', '01', '01', '01', 100, 1),
(1, 'A-01-01-02', 'A区1排1列2层', 'A', '01', '01', '02', 100, 1),
(1, 'A-01-02-01', 'A区1排2列1层', 'A', '01', '02', '01', 100, 1),
(1, 'B-01-01-01', 'B区1排1列1层', 'B', '01', '01', '01', 150, 1),
(2, 'C-01-01-01', 'C区1排1列1层', 'C', '01', '01', '01', 80, 1);

-- 初始化分类
INSERT INTO `wms_category` (`category_code`, `category_name`, `parent_id`, `sort`, `status`) VALUES
('C001', '电子产品', 0, 1, 1),
('C002', '办公用品', 0, 2, 1),
('C003', '食品饮料', 0, 3, 1),
('C001001', '手机', 1, 1, 1),
('C001002', '电脑', 1, 2, 1);

-- 初始化货物
INSERT INTO `wms_goods` (`goods_code`, `goods_name`, `category_id`, `brand`, `model`, `unit`, `price`, `cost_price`, `min_stock`, `max_stock`, `status`) VALUES
('G001', 'iPhone 15', 4, 'Apple', '128GB', '台', 6999.00, 6000.00, 10, 500, 1),
('G002', 'MacBook Pro', 5, 'Apple', '14寸 M3', '台', 14999.00, 13000.00, 5, 200, 1),
('G003', 'A4打印纸', 2, '得力', '500张/包', '包', 25.00, 18.00, 100, 2000, 1),
('G004', '签字笔', 2, '晨光', '0.5mm黑色', '支', 2.00, 1.00, 200, 5000, 1),
('G005', '矿泉水', 3, '农夫山泉', '550ml', '瓶', 2.00, 1.00, 500, 10000, 1);

-- 初始化库存
INSERT INTO `wms_inventory` (`goods_id`, `warehouse_id`, `location_id`, `quantity`, `available_qty`, `batch_no`, `cost_price`) VALUES
(1, 1, 1, 100, 100, 'BN20250101', 6000.00),
(2, 1, 2, 50, 50, 'BN20250102', 13000.00),
(3, 1, 3, 500, 500, 'BN20250103', 18.00),
(4, 1, 4, 1000, 1000, 'BN20250104', 1.00),
(5, 2, 5, 2000, 2000, 'BN20250105', 1.00);

-- 初始化供应商
INSERT INTO `wms_supplier` (`supplier_code`, `supplier_name`, `contact`, `phone`, `address`, `level`, `status`) VALUES
('S001', 'Apple中国', '王经理', '13800138001', '上海市浦东新区', 'A', 1),
('S002', '得力集团', '李经理', '13800138002', '浙江省宁波市', 'A', 1),
('S003', '农夫山泉', '张经理', '13800138003', '浙江省杭州市', 'B', 1);

-- 初始化客户
INSERT INTO `wms_customer` (`customer_code`, `customer_name`, `customer_type`, `contact`, `phone`, `address`, `level`, `status`) VALUES
('CU001', '腾讯科技', 'enterprise', '马经理', '13900139001', '深圳市南山区', 'vip', 1),
('CU002', '阿里巴巴', 'enterprise', '刘经理', '13900139002', '杭州市余杭区', 'vip', 1),
('CU003', '张三', 'personal', '张三', '13900139003', '北京市朝阳区', 'normal', 1);

-- sys_user - 用户表
-- sys_log - 操作日志表
-- wms_warehouse - 仓库表
-- wms_location - 库位表
-- wms_category - 货物分类表
-- wms_goods - 货物表
-- wms_inventory - 库存表
-- wms_supplier - 供应商表
-- wms_customer - 客户表
-- wms_inbound_order - 入库单表
-- wms_inbound_detail - 入库明细表
-- wms_outbound_order - 出库单表
-- wms_outbound_detail - 出库明细表
-- wms_inventory_check - 盘点表
-- wms_inventory_check_detail - 盘点明细表