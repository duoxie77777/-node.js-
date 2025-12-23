import { Controller, Post, Get, Put, Inject, Body, Query, Param } from '@midwayjs/core';
import { OrderService } from '../service/order.service';
import { BaseResponse } from '../common/BaseResponse';

@Controller('/')
export class OrderController {
  @Inject()
  orderService: OrderService;

  // 入库单
  @Get('/inbound')
  async listInbound(@Query('page') page: number, @Query('pageSize') pageSize: number, @Query('status') status: number) {
    const data = await this.orderService.findAllInbound(page || 1, pageSize || 10, status);
    return BaseResponse.success(data);
  }

  @Get('/inbound/:id')
  async getInbound(@Param('id') id: number) {
    const data = await this.orderService.findInboundById(id);
    return BaseResponse.success(data);
  }

  @Post('/inbound')
  async createInbound(@Body() body: any) {
    const data = await this.orderService.createInbound(body);
    return BaseResponse.success(data, '创建成功');
  }

  @Put('/inbound/:id/status')
  async updateInboundStatus(@Param('id') id: number, @Body() body: { status: number }) {
    await this.orderService.updateInboundStatus(id, body.status);
    return BaseResponse.success(null, '更新成功');
  }

  // 出库单
  @Get('/outbound')
  async listOutbound(@Query('page') page: number, @Query('pageSize') pageSize: number, @Query('status') status: number) {
    const data = await this.orderService.findAllOutbound(page || 1, pageSize || 10, status);
    return BaseResponse.success(data);
  }

  @Get('/outbound/:id')
  async getOutbound(@Param('id') id: number) {
    const data = await this.orderService.findOutboundById(id);
    return BaseResponse.success(data);
  }

  @Post('/outbound')
  async createOutbound(@Body() body: any) {
    const data = await this.orderService.createOutbound(body);
    return BaseResponse.success(data, '创建成功');
  }

  @Put('/outbound/:id/status')
  async updateOutboundStatus(@Param('id') id: number, @Body() body: { status: number }) {
    await this.orderService.updateOutboundStatus(id, body.status);
    return BaseResponse.success(null, '更新成功');
  }
}
