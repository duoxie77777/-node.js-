import { Provide } from '@midwayjs/core';
import { InjectEntityModel } from '@midwayjs/typeorm';
import { Repository } from 'typeorm';
import { Warehouse, Location } from '../entity/warehouse.entity';

@Provide()
export class WarehouseService {
  @InjectEntityModel(Warehouse)
  warehouseModel: Repository<Warehouse>;

  @InjectEntityModel(Location)
  locationModel: Repository<Location>;

  // 仓库
  async findAllWarehouses(page = 1, pageSize = 10, keyword?: string) {
    const qb = this.warehouseModel.createQueryBuilder('w');
    if (keyword) {
      qb.where('w.warehouseName LIKE :keyword OR w.warehouseCode LIKE :keyword', { keyword: `%${keyword}%` });
    }
    const [list, total] = await qb.skip((page - 1) * pageSize).take(pageSize).getManyAndCount();
    return { list, total, page, pageSize };
  }

  async findWarehouseById(id: number) {
    return this.warehouseModel.findOne({ where: { id } });
  }

  async createWarehouse(data: Partial<Warehouse>) {
    const entity = this.warehouseModel.create(data);
    return this.warehouseModel.save(entity);
  }

  async updateWarehouse(id: number, data: Partial<Warehouse>) {
    await this.warehouseModel.update(id, data);
    return { success: true };
  }

  async deleteWarehouse(id: number) {
    await this.warehouseModel.delete(id);
    return { success: true };
  }

  // 库位
  async findAllLocations(page = 1, pageSize = 10, warehouseId?: number) {
    const qb = this.locationModel.createQueryBuilder('l');
    if (warehouseId) {
      qb.where('l.warehouseId = :warehouseId', { warehouseId });
    }
    const [list, total] = await qb.skip((page - 1) * pageSize).take(pageSize).getManyAndCount();
    return { list, total, page, pageSize };
  }

  async findLocationById(id: number) {
    return this.locationModel.findOne({ where: { id } });
  }

  async createLocation(data: Partial<Location>) {
    const entity = this.locationModel.create(data);
    return this.locationModel.save(entity);
  }

  async updateLocation(id: number, data: Partial<Location>) {
    await this.locationModel.update(id, data);
    return { success: true };
  }

  async deleteLocation(id: number) {
    await this.locationModel.delete(id);
    return { success: true };
  }
}
