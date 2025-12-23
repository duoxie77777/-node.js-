import { Provide } from '@midwayjs/core';
import { InjectEntityModel } from '@midwayjs/typeorm';
import { Repository } from 'typeorm';
import { Inventory, InventoryCheck, InventoryCheckDetail } from '../entity/inventory.entity';
import { Goods } from '../entity/goods.entity';
import * as dayjs from 'dayjs';

@Provide()
export class InventoryService {
  @InjectEntityModel(Inventory)
  inventoryModel: Repository<Inventory>;

  @InjectEntityModel(InventoryCheck)
  checkModel: Repository<InventoryCheck>;

  @InjectEntityModel(InventoryCheckDetail)
  checkDetailModel: Repository<InventoryCheckDetail>;

  @InjectEntityModel(Goods)
  goodsModel: Repository<Goods>;

  // 库存查询
  async findAll(page = 1, pageSize = 10, warehouseId?: number, goodsId?: number) {
    const qb = this.inventoryModel.createQueryBuilder('i');
    if (warehouseId) {
      qb.andWhere('i.warehouseId = :warehouseId', { warehouseId });
    }
    if (goodsId) {
      qb.andWhere('i.goodsId = :goodsId', { goodsId });
    }
    const [list, total] = await qb.skip((page - 1) * pageSize).take(pageSize).getManyAndCount();
    return { list, total, page, pageSize };
  }

  // 库存预警
  async getWarning() {
    // 使用原生 SQL 查询来正确关联数据
    const list = await this.inventoryModel
      .createQueryBuilder('i')
      .innerJoin('wms_goods', 'g', 'g.id = i.goodsId')
      .where('(i.quantity <= g.minStock AND g.minStock > 0)')
      .orWhere('(i.quantity >= g.maxStock AND g.maxStock > 0)')
      .getMany();
    return list;
  }

  // 更新库存
  async updateInventory(goodsId: number, warehouseId: number, quantity: number, type: 'in' | 'out') {
    let inventory = await this.inventoryModel.findOne({ where: { goodsId, warehouseId } });
    if (!inventory) {
      inventory = this.inventoryModel.create({ goodsId, warehouseId, quantity: 0, availableQty: 0 });
    }
    if (type === 'in') {
      inventory.quantity += quantity;
      inventory.availableQty += quantity;
    } else {
      inventory.quantity -= quantity;
      inventory.availableQty -= quantity;
    }
    return this.inventoryModel.save(inventory);
  }

  // 库存调整（按ID）
  async adjustInventoryById(id: number, newQuantity: number, reason?: string) {
    const inventory = await this.inventoryModel.findOne({ where: { id } });
    if (!inventory) {
      throw new Error('库存记录不存在');
    }
    const diff = newQuantity - inventory.quantity;
    inventory.quantity = newQuantity;
    inventory.availableQty = Math.max(0, inventory.availableQty + diff);
    return this.inventoryModel.save(inventory);
  }

  // 盘点
  async createCheck(data: Partial<InventoryCheck>) {
    data.checkNo = 'CK' + dayjs().format('YYYYMMDDHHmmss');
    const entity = this.checkModel.create(data);
    return this.checkModel.save(entity);
  }

  async findAllChecks(page = 1, pageSize = 10) {
    const [list, total] = await this.checkModel.findAndCount({
      skip: (page - 1) * pageSize,
      take: pageSize,
      order: { createTime: 'DESC' },
    });
    return { list, total, page, pageSize };
  }

  async updateCheck(id: number, data: Partial<InventoryCheck>) {
    await this.checkModel.update(id, data);
    return { success: true };
  }
}
