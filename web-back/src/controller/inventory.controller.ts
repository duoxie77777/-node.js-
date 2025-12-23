import { Controller, Post, Get, Put, Inject, Body, Query, Param } from '@midwayjs/core';
import { InventoryService } from '../service/inventory.service';
import { BaseResponse } from '../common/BaseResponse';

@Controller('/')
export class InventoryController {
  @Inject()
  inventoryService: InventoryService;

  @Get('/inventory')
  async list(
    @Query('page') page: number,
    @Query('pageSize') pageSize: number,
    @Query('warehouseId') warehouseId: number,
    @Query('goodsId') goodsId: number
  ) {
    const data = await this.inventoryService.findAll(page || 1, pageSize || 10, warehouseId, goodsId);
    return BaseResponse.success(data);
  }

  @Get('/inventory/warning')
  async warning() {
    const data = await this.inventoryService.getWarning();
    return BaseResponse.success(data);
  }

  @Put('/inventory/:id/adjust')
  async adjustInventory(@Param('id') id: number, @Body() body: any) {
    const data = await this.inventoryService.adjustInventoryById(id, body.quantity, body.reason);
    return BaseResponse.success(data, '库存调整成功');
  }

  // 盘点
  @Get('/inventory/check')
  async listChecks(@Query('page') page: number, @Query('pageSize') pageSize: number) {
    const data = await this.inventoryService.findAllChecks(page || 1, pageSize || 10);
    return BaseResponse.success(data);
  }

  @Post('/inventory/check')
  async createCheck(@Body() body: any) {
    const data = await this.inventoryService.createCheck(body);
    return BaseResponse.success(data, '创建成功');
  }

  @Put('/inventory/check/:id')
  async updateCheck(@Param('id') id: number, @Body() body: any) {
    await this.inventoryService.updateCheck(id, body);
    return BaseResponse.success(null, '更新成功');
  }
}
