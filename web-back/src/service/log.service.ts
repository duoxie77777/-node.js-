import { Provide } from '@midwayjs/core';
import { InjectEntityModel } from '@midwayjs/typeorm';
import { Repository } from 'typeorm';
import { Log } from '../entity/log.entity';

@Provide()
export class LogService {
  @InjectEntityModel(Log)
  logModel: Repository<Log>;

  async create(data: Partial<Log>) {
    const entity = this.logModel.create(data);
    return this.logModel.save(entity);
  }

  async findAll(page = 1, pageSize = 10, module?: string) {
    const qb = this.logModel.createQueryBuilder('l');
    if (module) {
      qb.where('l.module = :module', { module });
    }
    const [list, total] = await qb
      .orderBy('l.createTime', 'DESC')
      .skip((page - 1) * pageSize)
      .take(pageSize)
      .getManyAndCount();
    return { list, total, page, pageSize };
  }
}
