import { Controller, Get, Inject, Query } from '@midwayjs/core';
import { DashboardService } from '../service/dashboard.service';
import { BaseResponse } from '../common/BaseResponse';

@Controller('/')
export class DashboardController {
  @Inject()
  dashboardService: DashboardService;

  @Get('/dashboard/stats')
  async getStats() {
    const data = await this.dashboardService.getStats();
    return BaseResponse.success(data);
  }

  @Get('/dashboard/chart')
  async getChartData(@Query('type') type: string) {
    const data = await this.dashboardService.getChartData(type || 'week');
    return BaseResponse.success(data);
  }

  @Get('/dashboard/category-distribution')
  async getCategoryDistribution() {
    const data = await this.dashboardService.getCategoryDistribution();
    return BaseResponse.success(data);
  }

  @Get('/dashboard/warehouse-capacity')
  async getWarehouseCapacity() {
    const data = await this.dashboardService.getWarehouseCapacity();
    return BaseResponse.success(data);
  }
}
