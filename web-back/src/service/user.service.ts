import { Provide, Inject } from '@midwayjs/core';
import { InjectEntityModel } from '@midwayjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entity/user.entity';
import { JwtService } from '@midwayjs/jwt';
import * as bcrypt from 'bcryptjs';

@Provide()
export class UserService {
  @InjectEntityModel(User)
  userModel: Repository<User>;

  @Inject()
  jwtService: JwtService;

  async login(username: string, password: string) {
    const user = await this.userModel.findOne({ where: { username } });
    if (!user) {
      return { success: false, message: '用户不存在' };
    }
    if (user.status !== 1) {
      return { success: false, message: '账号已被禁用' };
    }
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return { success: false, message: '密码错误' };
    }
    const token = await this.jwtService.sign({ id: user.id, username: user.username, role: user.role });
    return {
      success: true,
      data: {
        token,
        userInfo: {
          id: user.id,
          username: user.username,
          realName: user.realName,
          role: user.role,
          avatar: user.avatar,
        },
      },
    };
  }

  async register(data: Partial<User>) {
    const exist = await this.userModel.findOne({ where: { username: data.username } });
    if (exist) {
      return { success: false, message: '用户名已存在' };
    }
    data.password = await bcrypt.hash(data.password, 10);
    const user = this.userModel.create(data);
    await this.userModel.save(user);
    return { success: true, message: '注册成功' };
  }

  async findAll(page = 1, pageSize = 10, keyword?: string) {
    const qb = this.userModel.createQueryBuilder('u');
    if (keyword) {
      qb.where('u.username LIKE :keyword OR u.realName LIKE :keyword', { keyword: `%${keyword}%` });
    }
    const [list, total] = await qb
      .select(['u.id', 'u.username', 'u.realName', 'u.email', 'u.phone', 'u.role', 'u.status', 'u.createTime'])
      .skip((page - 1) * pageSize)
      .take(pageSize)
      .getManyAndCount();
    return { list, total, page, pageSize };
  }

  async findById(id: number) {
    return this.userModel.findOne({ where: { id } });
  }

  async update(id: number, data: Partial<User>) {
    if (data.password) {
      data.password = await bcrypt.hash(data.password, 10);
    }
    await this.userModel.update(id, data);
    return { success: true };
  }

  async delete(id: number) {
    await this.userModel.delete(id);
    return { success: true };
  }

  async resetAllPasswords(newPassword: string = '123456') {
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await this.userModel
      .createQueryBuilder()
      .update()
      .set({ password: hashedPassword })
      .execute();
    return { success: true };
  }

  async changePassword(userId: number, oldPassword: string, newPassword: string) {
    const user = await this.userModel.findOne({ where: { id: userId } });
    if (!user) {
      return { success: false, message: '用户不存在' };
    }
    const valid = await bcrypt.compare(oldPassword, user.password);
    if (!valid) {
      return { success: false, message: '原密码错误' };
    }
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await this.userModel.update(userId, { password: hashedPassword });
    return { success: true };
  }

  async resetPassword(userId: number, newPassword: string = '123456') {
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await this.userModel.update(userId, { password: hashedPassword });
    return { success: true };
  }
}
