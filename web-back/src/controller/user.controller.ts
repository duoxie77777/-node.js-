import { Controller, Post, Get, Put, Del, Inject, Body, Query, Param } from '@midwayjs/core';
import { Context } from '@midwayjs/koa';
import { UserService } from '../service/user.service';
import { BaseResponse } from '../common/BaseResponse';

@Controller('/')
export class UserController {
  @Inject()
  userService: UserService;

  @Inject()
  ctx: Context;

  @Post('/login')
  async login(@Body() body: { username: string; password: string }) {
    const result = await this.userService.login(body.username, body.password);
    if (result.success) {
      return BaseResponse.success(result.data);
    }
    return BaseResponse.error(result.message, 401);
  }

  @Post('/register')
  async register(@Body() body: any) {
    const result = await this.userService.register(body);
    if (result.success) {
      return BaseResponse.success(null, result.message);
    }
    return BaseResponse.error(result.message);
  }

  @Get('/user')
  async list(@Query('page') page: number, @Query('pageSize') pageSize: number, @Query('keyword') keyword: string) {
    const data = await this.userService.findAll(page || 1, pageSize || 10, keyword);
    return BaseResponse.success(data);
  }

  @Post('/user')
  async create(@Body() body: any) {
    const result = await this.userService.register(body);
    if (result.success) {
      return BaseResponse.success(null, '创建成功');
    }
    return BaseResponse.error(result.message);
  }

  @Put('/user/change-password')
  async changePassword(@Body() body: { oldPassword: string; newPassword: string }) {
    const userId = this.ctx.state.user?.id;
    if (!userId) {
      return BaseResponse.error('请先登录', 401);
    }
    const result = await this.userService.changePassword(userId, body.oldPassword, body.newPassword);
    if (result.success) {
      return BaseResponse.success(null, '密码修改成功');
    }
    return BaseResponse.error(result.message);
  }

  @Post('/user/reset-all-passwords')
  async resetAllPasswords() {
    await this.userService.resetAllPasswords('123456');
    return BaseResponse.success(null, '所有用户密码已重置为 123456');
  }

  @Put('/user/:id/reset-password')
  async resetPassword(@Param('id') id: number) {
    await this.userService.resetPassword(id, '123456');
    return BaseResponse.success(null, '密码已重置为 123456');
  }

  @Get('/user/:id')
  async detail(@Param('id') id: number) {
    const data = await this.userService.findById(id);
    return BaseResponse.success(data);
  }

  @Put('/user/:id')
  async update(@Param('id') id: number, @Body() body: any) {
    await this.userService.update(id, body);
    return BaseResponse.success(null, '更新成功');
  }

  @Del('/user/:id')
  async delete(@Param('id') id: number) {
    await this.userService.delete(id);
    return BaseResponse.success(null, '删除成功');
  }
}
