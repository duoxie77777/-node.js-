import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('wms_category')
export class Category {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'category_code', length: 50, unique: true })
  categoryCode: string;

  @Column({ name: 'category_name', length: 100 })
  categoryName: string;

  @Column({ name: 'parent_id', default: 0 })
  parentId: number;

  @Column({ default: 0 })
  sort: number;

  @Column({ type: 'tinyint', default: 1 })
  status: number;

  @Column({ length: 255, nullable: true })
  remark: string;

  @CreateDateColumn({ name: 'create_time' })
  createTime: Date;

  @UpdateDateColumn({ name: 'update_time' })
  updateTime: Date;
}

@Entity('wms_goods')
export class Goods {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'goods_code', length: 50, unique: true })
  goodsCode: string;

  @Column({ name: 'goods_name', length: 100 })
  goodsName: string;

  @Column({ name: 'category_id', nullable: true })
  categoryId: number;

  @Column({ length: 50, nullable: true })
  brand: string;

  @Column({ length: 50, nullable: true })
  model: string;

  @Column({ length: 20, nullable: true })
  unit: string;

  @Column({ length: 50, nullable: true })
  barcode: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  price: number;

  @Column({ name: 'cost_price', type: 'decimal', precision: 10, scale: 2, default: 0 })
  costPrice: number;

  @Column({ name: 'min_stock', default: 0 })
  minStock: number;

  @Column({ name: 'max_stock', default: 0 })
  maxStock: number;

  @Column({ length: 255, nullable: true })
  image: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'tinyint', default: 1 })
  status: number;

  @CreateDateColumn({ name: 'create_time' })
  createTime: Date;

  @UpdateDateColumn({ name: 'update_time' })
  updateTime: Date;
}
