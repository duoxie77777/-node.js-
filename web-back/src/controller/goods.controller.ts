import { Controller, Post, Get, Put, Del, Inject, Body, Query, Param } from '@midwayjs/core';
import { GoodsService } from '../service/goods.service';
import { BaseResponse } from '../common/BaseResponse';

@Controller('/')
export class GoodsController {
  @Inject()
  goodsService: GoodsService;

  // 货物
  @Get('/goods')
  async listGoods(
    @Query('page') page: number,
    @Query('pageSize') pageSize: number,
    @Query('keyword') keyword: string,
    @Query('categoryId') categoryId: number
  ) {
    const data = await this.goodsService.findAllGoods(page || 1, pageSize || 10, keyword, categoryId);
    return BaseResponse.success(data);
  }

  @Get('/goods/:id')
  async getGoods(@Param('id') id: number) {
    const data = await this.goodsService.findGoodsById(id);
    return BaseResponse.success(data);
  }

  @Post('/goods')
  async createGoods(@Body() body: any) {
    const data = await this.goodsService.createGoods(body);
    return BaseResponse.success(data, '创建成功');
  }

  @Put('/goods/:id')
  async updateGoods(@Param('id') id: number, @Body() body: any) {
    await this.goodsService.updateGoods(id, body);
    return BaseResponse.success(null, '更新成功');
  }

  @Del('/goods/:id')
  async deleteGoods(@Param('id') id: number) {
    await this.goodsService.deleteGoods(id);
    return BaseResponse.success(null, '删除成功');
  }

  // 分类
  @Get('/category')
  async listCategories() {
    const data = await this.goodsService.findAllCategories();
    return BaseResponse.success(data);
  }

  @Get('/category/:id')
  async getCategory(@Param('id') id: number) {
    const data = await this.goodsService.findCategoryById(id);
    return BaseResponse.success(data);
  }

  @Post('/category')
  async createCategory(@Body() body: any) {
    const data = await this.goodsService.createCategory(body);
    return BaseResponse.success(data, '创建成功');
  }

  @Put('/category/:id')
  async updateCategory(@Param('id') id: number, @Body() body: any) {
    await this.goodsService.updateCategory(id, body);
    return BaseResponse.success(null, '更新成功');
  }

  @Del('/category/:id')
  async deleteCategory(@Param('id') id: number) {
    await this.goodsService.deleteCategory(id);
    return BaseResponse.success(null, '删除成功');
  }
}
