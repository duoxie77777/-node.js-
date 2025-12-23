import { Provide, Inject } from '@midwayjs/core';
import { InjectEntityModel } from '@midwayjs/typeorm';
import { Repository } from 'typeorm';
import { InboundOrder, InboundDetail, OutboundOrder, OutboundDetail } from '../entity/order.entity';
import { InventoryService } from './inventory.service';
import * as dayjs from 'dayjs';

@Provide()
export class OrderService {
  @InjectEntityModel(InboundOrder)
  inboundModel: Repository<InboundOrder>;

  @InjectEntityModel(InboundDetail)
  inboundDetailModel: Repository<InboundDetail>;

  @InjectEntityModel(OutboundOrder)
  outboundModel: Repository<OutboundOrder>;

  @InjectEntityModel(OutboundDetail)
  outboundDetailModel: Repository<OutboundDetail>;

  @Inject()
  inventoryService: InventoryService;

  // 入库单
  async findAllInbound(page = 1, pageSize = 10, status?: number) {
    const qb = this.inboundModel.createQueryBuilder('o');
    if (status !== undefined) {
      qb.where('o.status = :status', { status });
    }
    const [list, total] = await qb.orderBy('o.createTime', 'DESC').skip((page - 1) * pageSize).take(pageSize).getManyAndCount();
    return { list, total, page, pageSize };
  }

  async findInboundById(id: number) {
    const order = await this.inboundModel.findOne({ where: { id } });
    const details = await this.inboundDetailModel.find({ where: { orderId: id } });
    return { ...order, details };
  }

  async createInbound(data: any) {
    const orderNo = 'IN' + dayjs().format('YYYYMMDDHHmmss');
    const { details, ...orderData } = data;
    
    let totalQty = 0;
    let totalAmount = 0;
    details?.forEach((d: any) => {
      totalQty += d.quantity || 0;
      totalAmount += (d.quantity || 0) * (d.price || 0);
    });

    const order = new InboundOrder();
    Object.assign(order, { ...orderData, orderNo, totalQty, totalAmount });
    const savedOrder = await this.inboundModel.save(order);

    if (details?.length) {
      for (const d of details) {
        const detail = new InboundDetail();
        Object.assign(detail, {
          ...d,
          orderId: savedOrder.id,
          amount: (d.quantity || 0) * (d.price || 0),
        });
        await this.inboundDetailModel.save(detail);
      }
    }

    return savedOrder;
  }

  async updateInboundStatus(id: number, status: number) {
    const order = await this.inboundModel.findOne({ where: { id } });
    if (status === 2 && order.status === 1) {
      // 完成入库，更新库存
      const details = await this.inboundDetailModel.find({ where: { orderId: id } });
      for (const d of details) {
        await this.inventoryService.updateInventory(d.goodsId, order.warehouseId, d.quantity, 'in');
      }
    }
    await this.inboundModel.update(id, { status });
    return { success: true };
  }

  // 出库单
  async findAllOutbound(page = 1, pageSize = 10, status?: number) {
    const qb = this.outboundModel.createQueryBuilder('o');
    if (status !== undefined) {
      qb.where('o.status = :status', { status });
    }
    const [list, total] = await qb.orderBy('o.createTime', 'DESC').skip((page - 1) * pageSize).take(pageSize).getManyAndCount();
    return { list, total, page, pageSize };
  }

  async findOutboundById(id: number) {
    const order = await this.outboundModel.findOne({ where: { id } });
    const details = await this.outboundDetailModel.find({ where: { orderId: id } });
    return { ...order, details };
  }

  async createOutbound(data: any) {
    const orderNo = 'OUT' + dayjs().format('YYYYMMDDHHmmss');
    const { details, ...orderData } = data;

    let totalQty = 0;
    let totalAmount = 0;
    details?.forEach((d: any) => {
      totalQty += d.quantity || 0;
      totalAmount += (d.quantity || 0) * (d.price || 0);
    });

    const order = new OutboundOrder();
    Object.assign(order, { ...orderData, orderNo, totalQty, totalAmount });
    const savedOrder = await this.outboundModel.save(order);

    if (details?.length) {
      for (const d of details) {
        const detail = new OutboundDetail();
        Object.assign(detail, {
          ...d,
          orderId: savedOrder.id,
          amount: (d.quantity || 0) * (d.price || 0),
        });
        await this.outboundDetailModel.save(detail);
      }
    }

    return savedOrder;
  }

  async updateOutboundStatus(id: number, status: number) {
    const order = await this.outboundModel.findOne({ where: { id } });
    if (status === 2 && order.status === 1) {
      // 完成出库，更新库存
      const details = await this.outboundDetailModel.find({ where: { orderId: id } });
      for (const d of details) {
        await this.inventoryService.updateInventory(d.goodsId, order.warehouseId, d.quantity, 'out');
      }
    }
    await this.outboundModel.update(id, { status });
    return { success: true };
  }
}
