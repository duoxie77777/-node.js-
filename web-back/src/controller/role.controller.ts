import { Controller, Post, Get, Put, Del, Inject, Body, Param } from '@midwayjs/core';
import { RoleService } from '../service/role.service';
import { BaseResponse } from '../common/BaseResponse';

@Controller('/role')
export class RoleController {
  @Inject()
  roleService: RoleService;

  @Get('/')
  async list() {
    const data = await this.roleService.findAll();
    return BaseResponse.success(data);
  }

  @Get('/:id')
  async get(@Param('id') id: number) {
    const data = await this.roleService.findById(id);
    return BaseResponse.success(data);
  }

  @Get('/code/:code')
  async getByCode(@Param('code') code: string) {
    const data = await this.roleService.findByCode(code);
    return BaseResponse.success(data);
  }

  @Post('/')
  async create(@Body() body: any) {
    const data = await this.roleService.create(body);
    return BaseResponse.success(data, '创建成功');
  }

  @Put('/:id')
  async update(@Param('id') id: number, @Body() body: any) {
    await this.roleService.update(id, body);
    return BaseResponse.success(null, '更新成功');
  }

  @Put('/:id/permissions')
  async updatePermissions(@Param('id') id: number, @Body() body: any) {
    const { permissions, menus, routes } = body;
    await this.roleService.updatePermissions(id, permissions, menus, routes);
    return BaseResponse.success(null, '权限更新成功');
  }

  @Del('/:id')
  async delete(@Param('id') id: number) {
    await this.roleService.delete(id);
    return BaseResponse.success(null, '删除成功');
  }
}
