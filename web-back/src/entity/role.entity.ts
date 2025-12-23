import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity('sys_role')
export class Role {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 50, unique: true })
  code: string;

  @Column({ length: 50 })
  name: string;

  @Column({ length: 255, nullable: true })
  description: string;

  @Column({ type: 'text', nullable: true })
  permissions: string; // JSON 字符串存储权限ID数组

  @Column({ type: 'text', nullable: true })
  menus: string; // JSON 字符串存储菜单key数组

  @Column({ type: 'text', nullable: true })
  routes: string; // JSON 字符串存储路由数组

  @Column({ type: 'tinyint', default: 1 })
  status: number;

  @CreateDateColumn({ name: 'create_time' })
  createTime: Date;

  @UpdateDateColumn({ name: 'update_time' })
  updateTime: Date;
}
