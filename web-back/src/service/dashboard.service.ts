import { Provide } from '@midwayjs/core';
import { InjectEntityModel } from '@midwayjs/typeorm';
import { Repository } from 'typeorm';
import { Goods } from '../entity/goods.entity';
import { Inventory } from '../entity/inventory.entity';
import { InboundOrder, OutboundOrder } from '../entity/order.entity';
import { Warehouse } from '../entity/warehouse.entity';
import { Supplier, Customer } from '../entity/supplier.entity';
import * as dayjs from 'dayjs';

@Provide()
export class DashboardService {
  @InjectEntityModel(Goods)
  goodsModel: Repository<Goods>;

  @InjectEntityModel(Inventory)
  inventoryModel: Repository<Inventory>;

  @InjectEntityModel(InboundOrder)
  inboundModel: Repository<InboundOrder>;

  @InjectEntityModel(OutboundOrder)
  outboundModel: Repository<OutboundOrder>;

  @InjectEntityModel(Warehouse)
  warehouseModel: Repository<Warehouse>;

  @InjectEntityModel(Supplier)
  supplierModel: Repository<Supplier>;

  @InjectEntityModel(Customer)
  customerModel: Repository<Customer>;

  async getStats() {
    // 基础统计
    const goodsCount = await this.goodsModel.count();
    const warehouseCount = await this.warehouseModel.count();
    const supplierCount = await this.supplierModel.count();
    const customerCount = await this.customerModel.count();

    // 库存总量
    const inventoryResult = await this.inventoryModel
      .createQueryBuilder('i')
      .select('SUM(i.quantity)', 'total')
      .getRawOne();
    const totalInventory = parseInt(inventoryResult?.total) || 0;

    // 入库总金额
    const inboundAmountResult = await this.inboundModel
      .createQueryBuilder('o')
      .select('SUM(o.totalAmount)', 'total')
      .getRawOne();
    const totalInboundAmount = parseFloat(inboundAmountResult?.total) || 0;

    // 出库总金额
    const outboundAmountResult = await this.outboundModel
      .createQueryBuilder('o')
      .select('SUM(o.totalAmount)', 'total')
      .getRawOne();
    const totalOutboundAmount = parseFloat(outboundAmountResult?.total) || 0;

    // 今日入库单数
    const today = dayjs().format('YYYY-MM-DD');
    const todayInboundCount = await this.inboundModel
      .createQueryBuilder('o')
      .where('DATE(o.createTime) = :today', { today })
      .getCount();

    // 今日出库单数
    const todayOutboundCount = await this.outboundModel
      .createQueryBuilder('o')
      .where('DATE(o.createTime) = :today', { today })
      .getCount();

    // 库存预警数量 - 使用子查询方式
    const warningResult = await this.inventoryModel
      .createQueryBuilder('i')
      .innerJoin('wms_goods', 'g', 'g.id = i.goodsId')
      .where('i.quantity <= g.minStock AND g.minStock > 0')
      .getCount();
    const warningCount = warningResult || 0;

    return {
      goodsCount,
      warehouseCount,
      supplierCount,
      customerCount,
      totalInventory,
      todayInbound: totalInboundAmount,
      todayOutbound: totalOutboundAmount,
      todayInboundCount,
      todayOutboundCount,
      warningCount,
    };
  }

  async getChartData(type: string = 'week') {
    const days: string[] = [];
    const inboundData: number[] = [];
    const outboundData: number[] = [];

    let dayCount = 7;
    if (type === 'month') dayCount = 30;
    if (type === 'year') dayCount = 12;

    if (type === 'year') {
      // 按月统计
      for (let i = 11; i >= 0; i--) {
        const monthStart = dayjs().subtract(i, 'month').startOf('month').format('YYYY-MM-DD');
        const monthEnd = dayjs().subtract(i, 'month').endOf('month').format('YYYY-MM-DD');
        days.push(dayjs().subtract(i, 'month').format('MM月'));

        const inCount = await this.inboundModel
          .createQueryBuilder('o')
          .where('DATE(o.createTime) >= :start AND DATE(o.createTime) <= :end', { start: monthStart, end: monthEnd })
          .getCount();
        inboundData.push(inCount);

        const outCount = await this.outboundModel
          .createQueryBuilder('o')
          .where('DATE(o.createTime) >= :start AND DATE(o.createTime) <= :end', { start: monthStart, end: monthEnd })
          .getCount();
        outboundData.push(outCount);
      }
    } else {
      // 按天统计
      for (let i = dayCount - 1; i >= 0; i--) {
        const date = dayjs().subtract(i, 'day').format('YYYY-MM-DD');
        days.push(dayjs().subtract(i, 'day').format('MM-DD'));

        const inCount = await this.inboundModel
          .createQueryBuilder('o')
          .where('DATE(o.createTime) = :date', { date })
          .getCount();
        inboundData.push(inCount);

        const outCount = await this.outboundModel
          .createQueryBuilder('o')
          .where('DATE(o.createTime) = :date', { date })
          .getCount();
        outboundData.push(outCount);
      }
    }

    return { days, inboundData, outboundData };
  }

  // 获取库存分布（按分类）
  async getCategoryDistribution() {
    const result = await this.inventoryModel
      .createQueryBuilder('i')
      .innerJoin('wms_goods', 'g', 'g.id = i.goodsId')
      .innerJoin('wms_category', 'c', 'c.id = g.categoryId')
      .select('c.categoryName', 'name')
      .addSelect('SUM(i.quantity)', 'value')
      .groupBy('c.id')
      .getRawMany();

    return result.map(item => ({
      name: item.name || '未分类',
      value: parseInt(item.value) || 0
    }));
  }

  // 获取仓库容量使用情况
  async getWarehouseCapacity() {
    const warehouses = await this.warehouseModel.find();
    const result = [];

    for (const warehouse of warehouses) {
      const usedResult = await this.inventoryModel
        .createQueryBuilder('i')
        .select('SUM(i.quantity)', 'used')
        .where('i.warehouseId = :warehouseId', { warehouseId: warehouse.id })
        .getRawOne();

      result.push({
        id: warehouse.id,
        warehouseName: warehouse.warehouseName,
        capacity: warehouse.capacity || 10000,
        usedCapacity: parseInt(usedResult?.used) || 0
      });
    }

    return result;
  }
}
