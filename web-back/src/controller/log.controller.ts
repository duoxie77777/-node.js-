import { Controller, Get, Inject, Query } from '@midwayjs/core';
import { LogService } from '../service/log.service';
import { BaseResponse } from '../common/BaseResponse';

@Controller('/')
export class LogController {
  @Inject()
  logService: LogService;

  @Get('/log')
  async list(@Query('page') page: number, @Query('pageSize') pageSize: number, @Query('module') module: string) {
    const data = await this.logService.findAll(page || 1, pageSize || 10, module);
    return BaseResponse.success(data);
  }
}
