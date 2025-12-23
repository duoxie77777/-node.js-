import { Controller, Post, Get, Put, Del, Inject, Body, Query, Param } from '@midwayjs/core';
import { WarehouseService } from '../service/warehouse.service';
import { BaseResponse } from '../common/BaseResponse';

@Controller('/')
export class WarehouseController {
  @Inject()
  warehouseService: WarehouseService;

  // 仓库
  @Get('/warehouse')
  async listWarehouses(@Query('page') page: number, @Query('pageSize') pageSize: number, @Query('keyword') keyword: string) {
    const data = await this.warehouseService.findAllWarehouses(page || 1, pageSize || 10, keyword);
    return BaseResponse.success(data);
  }

  @Get('/warehouse/:id')
  async getWarehouse(@Param('id') id: number) {
    const data = await this.warehouseService.findWarehouseById(id);
    return BaseResponse.success(data);
  }

  @Post('/warehouse')
  async createWarehouse(@Body() body: any) {
    const data = await this.warehouseService.createWarehouse(body);
    return BaseResponse.success(data, '创建成功');
  }

  @Put('/warehouse/:id')
  async updateWarehouse(@Param('id') id: number, @Body() body: any) {
    await this.warehouseService.updateWarehouse(id, body);
    return BaseResponse.success(null, '更新成功');
  }

  @Del('/warehouse/:id')
  async deleteWarehouse(@Param('id') id: number) {
    await this.warehouseService.deleteWarehouse(id);
    return BaseResponse.success(null, '删除成功');
  }

  // 库位
  @Get('/location')
  async listLocations(@Query('page') page: number, @Query('pageSize') pageSize: number, @Query('warehouseId') warehouseId: number) {
    const data = await this.warehouseService.findAllLocations(page || 1, pageSize || 10, warehouseId);
    return BaseResponse.success(data);
  }

  @Get('/location/:id')
  async getLocation(@Param('id') id: number) {
    const data = await this.warehouseService.findLocationById(id);
    return BaseResponse.success(data);
  }

  @Post('/location')
  async createLocation(@Body() body: any) {
    const data = await this.warehouseService.createLocation(body);
    return BaseResponse.success(data, '创建成功');
  }

  @Put('/location/:id')
  async updateLocation(@Param('id') id: number, @Body() body: any) {
    await this.warehouseService.updateLocation(id, body);
    return BaseResponse.success(null, '更新成功');
  }

  @Del('/location/:id')
  async deleteLocation(@Param('id') id: number) {
    await this.warehouseService.deleteLocation(id);
    return BaseResponse.success(null, '删除成功');
  }
}
