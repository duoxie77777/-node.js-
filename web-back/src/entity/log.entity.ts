import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

@Entity('sys_log')
export class Log {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'user_id', nullable: true })
  userId: number;

  @Column({ length: 50, nullable: true })
  username: string;

  @Column({ length: 50, nullable: true })
  module: string;

  @Column({ length: 100, nullable: true })
  action: string;

  @Column({ type: 'text', nullable: true })
  content: string;

  @Column({ length: 50, nullable: true })
  ip: string;

  @CreateDateColumn({ name: 'create_time' })
  createTime: Date;
}
