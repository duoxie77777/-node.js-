import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('wms_supplier')
export class Supplier {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'supplier_code', length: 50, unique: true })
  supplierCode: string;

  @Column({ name: 'supplier_name', length: 100 })
  supplierName: string;

  @Column({ length: 50, nullable: true })
  contact: string;

  @Column({ length: 20, nullable: true })
  phone: string;

  @Column({ length: 100, nullable: true })
  email: string;

  @Column({ length: 255, nullable: true })
  address: string;

  @Column({ length: 10, default: 'B' })
  level: string;

  @Column({ type: 'tinyint', default: 1 })
  status: number;

  @Column({ length: 255, nullable: true })
  remark: string;

  @CreateDateColumn({ name: 'create_time' })
  createTime: Date;

  @UpdateDateColumn({ name: 'update_time' })
  updateTime: Date;
}

@Entity('wms_customer')
export class Customer {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'customer_code', length: 50, unique: true })
  customerCode: string;

  @Column({ name: 'customer_name', length: 100 })
  customerName: string;

  @Column({ name: 'customer_type', length: 20, default: 'enterprise' })
  customerType: string;

  @Column({ length: 50, nullable: true })
  contact: string;

  @Column({ length: 20, nullable: true })
  phone: string;

  @Column({ length: 100, nullable: true })
  email: string;

  @Column({ length: 255, nullable: true })
  address: string;

  @Column({ length: 10, default: 'normal' })
  level: string;

  @Column({ type: 'tinyint', default: 1 })
  status: number;

  @Column({ length: 255, nullable: true })
  remark: string;

  @CreateDateColumn({ name: 'create_time' })
  createTime: Date;

  @UpdateDateColumn({ name: 'update_time' })
  updateTime: Date;
}
