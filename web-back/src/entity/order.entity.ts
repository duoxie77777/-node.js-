import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('wms_inbound_order')
export class InboundOrder {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'order_no', length: 50, unique: true })
  orderNo: string;

  @Column({ name: 'order_type', length: 20, default: 'purchase' })
  orderType: string;

  @Column({ name: 'supplier_id', nullable: true })
  supplierId: number;

  @Column({ name: 'warehouse_id' })
  warehouseId: number;

  @Column({ name: 'total_qty', default: 0 })
  totalQty: number;

  @Column({ name: 'total_amount', type: 'decimal', precision: 12, scale: 2, default: 0 })
  totalAmount: number;

  @Column({ type: 'tinyint', default: 0 })
  status: number;

  @Column({ name: 'operator_id', nullable: true })
  operatorId: number;

  @Column({ length: 255, nullable: true })
  remark: string;

  @CreateDateColumn({ name: 'create_time' })
  createTime: Date;

  @UpdateDateColumn({ name: 'update_time' })
  updateTime: Date;
}

@Entity('wms_inbound_detail')
export class InboundDetail {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'order_id' })
  orderId: number;

  @Column({ name: 'goods_id' })
  goodsId: number;

  @Column({ name: 'location_id', nullable: true })
  locationId: number;

  @Column({ default: 0 })
  quantity: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  price: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  amount: number;

  @Column({ name: 'batch_no', length: 50, nullable: true })
  batchNo: string;

  @Column({ name: 'production_date', type: 'date', nullable: true })
  productionDate: Date;

  @Column({ name: 'expiry_date', type: 'date', nullable: true })
  expiryDate: Date;

  @Column({ length: 255, nullable: true })
  remark: string;

  @CreateDateColumn({ name: 'create_time' })
  createTime: Date;
}

@Entity('wms_outbound_order')
export class OutboundOrder {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'order_no', length: 50, unique: true })
  orderNo: string;

  @Column({ name: 'order_type', length: 20, default: 'sale' })
  orderType: string;

  @Column({ name: 'customer_id', nullable: true })
  customerId: number;

  @Column({ name: 'warehouse_id' })
  warehouseId: number;

  @Column({ name: 'total_qty', default: 0 })
  totalQty: number;

  @Column({ name: 'total_amount', type: 'decimal', precision: 12, scale: 2, default: 0 })
  totalAmount: number;

  @Column({ type: 'tinyint', default: 0 })
  status: number;

  @Column({ name: 'operator_id', nullable: true })
  operatorId: number;

  @Column({ length: 255, nullable: true })
  remark: string;

  @CreateDateColumn({ name: 'create_time' })
  createTime: Date;

  @UpdateDateColumn({ name: 'update_time' })
  updateTime: Date;
}

@Entity('wms_outbound_detail')
export class OutboundDetail {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'order_id' })
  orderId: number;

  @Column({ name: 'goods_id' })
  goodsId: number;

  @Column({ name: 'location_id', nullable: true })
  locationId: number;

  @Column({ default: 0 })
  quantity: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  price: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  amount: number;

  @Column({ name: 'batch_no', length: 50, nullable: true })
  batchNo: string;

  @Column({ length: 255, nullable: true })
  remark: string;

  @CreateDateColumn({ name: 'create_time' })
  createTime: Date;
}
