import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('wms_inventory')
export class Inventory {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'goods_id' })
  goodsId: number;

  @Column({ name: 'warehouse_id' })
  warehouseId: number;

  @Column({ name: 'location_id', nullable: true })
  locationId: number;

  @Column({ default: 0 })
  quantity: number;

  @Column({ name: 'available_qty', default: 0 })
  availableQty: number;

  @Column({ name: 'locked_qty', default: 0 })
  lockedQty: number;

  @Column({ name: 'batch_no', length: 50, nullable: true })
  batchNo: string;

  @Column({ name: 'production_date', type: 'date', nullable: true })
  productionDate: Date;

  @Column({ name: 'expiry_date', type: 'date', nullable: true })
  expiryDate: Date;

  @Column({ name: 'cost_price', type: 'decimal', precision: 10, scale: 2, default: 0 })
  costPrice: number;

  @CreateDateColumn({ name: 'create_time' })
  createTime: Date;

  @UpdateDateColumn({ name: 'update_time' })
  updateTime: Date;
}

@Entity('wms_inventory_check')
export class InventoryCheck {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'check_no', length: 50, unique: true })
  checkNo: string;

  @Column({ name: 'warehouse_id' })
  warehouseId: number;

  @Column({ name: 'check_type', length: 20, default: 'all' })
  checkType: string;

  @Column({ type: 'tinyint', default: 0 })
  status: number;

  @Column({ name: 'total_items', default: 0 })
  totalItems: number;

  @Column({ name: 'diff_items', default: 0 })
  diffItems: number;

  @Column({ name: 'operator_id', nullable: true })
  operatorId: number;

  @Column({ name: 'start_time', type: 'datetime', nullable: true })
  startTime: Date;

  @Column({ name: 'end_time', type: 'datetime', nullable: true })
  endTime: Date;

  @Column({ length: 255, nullable: true })
  remark: string;

  @CreateDateColumn({ name: 'create_time' })
  createTime: Date;

  @UpdateDateColumn({ name: 'update_time' })
  updateTime: Date;
}

@Entity('wms_inventory_check_detail')
export class InventoryCheckDetail {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'check_id' })
  checkId: number;

  @Column({ name: 'goods_id' })
  goodsId: number;

  @Column({ name: 'location_id', nullable: true })
  locationId: number;

  @Column({ name: 'system_qty', default: 0 })
  systemQty: number;

  @Column({ name: 'actual_qty', nullable: true })
  actualQty: number;

  @Column({ name: 'diff_qty', default: 0 })
  diffQty: number;

  @Column({ name: 'diff_reason', length: 255, nullable: true })
  diffReason: string;

  @Column({ type: 'tinyint', default: 0 })
  status: number;

  @Column({ name: 'check_time', type: 'datetime', nullable: true })
  checkTime: Date;

  @CreateDateColumn({ name: 'create_time' })
  createTime: Date;
}
