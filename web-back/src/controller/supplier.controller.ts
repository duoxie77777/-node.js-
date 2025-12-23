import { Controller, Post, Get, Put, Del, Inject, Body, Query, Param } from '@midwayjs/core';
import { SupplierService } from '../service/supplier.service';
import { BaseResponse } from '../common/BaseResponse';

@Controller('/')
export class SupplierController {
  @Inject()
  supplierService: SupplierService;

  // 供应商
  @Get('/supplier')
  async listSuppliers(@Query('page') page: number, @Query('pageSize') pageSize: number, @Query('keyword') keyword: string) {
    const data = await this.supplierService.findAllSuppliers(page || 1, pageSize || 10, keyword);
    return BaseResponse.success(data);
  }

  @Get('/supplier/:id')
  async getSupplier(@Param('id') id: number) {
    const data = await this.supplierService.findSupplierById(id);
    return BaseResponse.success(data);
  }

  @Post('/supplier')
  async createSupplier(@Body() body: any) {
    const data = await this.supplierService.createSupplier(body);
    return BaseResponse.success(data, '创建成功');
  }

  @Put('/supplier/:id')
  async updateSupplier(@Param('id') id: number, @Body() body: any) {
    await this.supplierService.updateSupplier(id, body);
    return BaseResponse.success(null, '更新成功');
  }

  @Del('/supplier/:id')
  async deleteSupplier(@Param('id') id: number) {
    await this.supplierService.deleteSupplier(id);
    return BaseResponse.success(null, '删除成功');
  }

  // 客户
  @Get('/customer')
  async listCustomers(@Query('page') page: number, @Query('pageSize') pageSize: number, @Query('keyword') keyword: string) {
    const data = await this.supplierService.findAllCustomers(page || 1, pageSize || 10, keyword);
    return BaseResponse.success(data);
  }

  @Get('/customer/:id')
  async getCustomer(@Param('id') id: number) {
    const data = await this.supplierService.findCustomerById(id);
    return BaseResponse.success(data);
  }

  @Post('/customer')
  async createCustomer(@Body() body: any) {
    const data = await this.supplierService.createCustomer(body);
    return BaseResponse.success(data, '创建成功');
  }

  @Put('/customer/:id')
  async updateCustomer(@Param('id') id: number, @Body() body: any) {
    await this.supplierService.updateCustomer(id, body);
    return BaseResponse.success(null, '更新成功');
  }

  @Del('/customer/:id')
  async deleteCustomer(@Param('id') id: number) {
    await this.supplierService.deleteCustomer(id);
    return BaseResponse.success(null, '删除成功');
  }
}
