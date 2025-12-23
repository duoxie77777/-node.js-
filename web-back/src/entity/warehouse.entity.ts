import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('wms_warehouse')
export class Warehouse {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'warehouse_code', length: 50, unique: true })
  warehouseCode: string;

  @Column({ name: 'warehouse_name', length: 100 })
  warehouseName: string;

  @Column({ name: 'warehouse_type', length: 50, nullable: true })
  warehouseType: string;

  @Column({ length: 255, nullable: true })
  address: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  area: number;

  @Column({ type: 'int', nullable: true })
  capacity: number;

  @Column({ length: 50, nullable: true })
  manager: string;

  @Column({ length: 20, nullable: true })
  phone: string;

  @Column({ type: 'tinyint', default: 1 })
  status: number;

  @Column({ length: 255, nullable: true })
  remark: string;

  @CreateDateColumn({ name: 'create_time' })
  createTime: Date;

  @UpdateDateColumn({ name: 'update_time' })
  updateTime: Date;
}

@Entity('wms_location')
export class Location {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'warehouse_id' })
  warehouseId: number;

  @Column({ name: 'location_code', length: 50, unique: true })
  locationCode: string;

  @Column({ name: 'location_name', length: 100, nullable: true })
  locationName: string;

  @Column({ length: 50, nullable: true })
  area: string;

  @Column({ name: 'row_num', length: 10, nullable: true })
  rowNum: string;

  @Column({ name: 'column_num', length: 10, nullable: true })
  columnNum: string;

  @Column({ name: 'layer_num', length: 10, nullable: true })
  layerNum: string;

  @Column({ type: 'int', nullable: true })
  capacity: number;

  @Column({ type: 'tinyint', default: 1 })
  status: number;

  @Column({ length: 255, nullable: true })
  remark: string;

  @CreateDateColumn({ name: 'create_time' })
  createTime: Date;

  @UpdateDateColumn({ name: 'update_time' })
  updateTime: Date;
}
