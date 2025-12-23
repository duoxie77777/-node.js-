import { Provide } from '@midwayjs/core';
import { InjectEntityModel } from '@midwayjs/typeorm';
import { Repository } from 'typeorm';
import { Supplier, Customer } from '../entity/supplier.entity';

@Provide()
export class SupplierService {
  @InjectEntityModel(Supplier)
  supplierModel: Repository<Supplier>;

  @InjectEntityModel(Customer)
  customerModel: Repository<Customer>;

  // 供应商
  async findAllSuppliers(page = 1, pageSize = 10, keyword?: string) {
    const qb = this.supplierModel.createQueryBuilder('s');
    if (keyword) {
      qb.where('s.supplierName LIKE :keyword OR s.supplierCode LIKE :keyword', { keyword: `%${keyword}%` });
    }
    const [list, total] = await qb.skip((page - 1) * pageSize).take(pageSize).getManyAndCount();
    return { list, total, page, pageSize };
  }

  async findSupplierById(id: number) {
    return this.supplierModel.findOne({ where: { id } });
  }

  async createSupplier(data: Partial<Supplier>) {
    const entity = this.supplierModel.create(data);
    return this.supplierModel.save(entity);
  }

  async updateSupplier(id: number, data: Partial<Supplier>) {
    await this.supplierModel.update(id, data);
    return { success: true };
  }

  async deleteSupplier(id: number) {
    await this.supplierModel.delete(id);
    return { success: true };
  }

  // 客户
  async findAllCustomers(page = 1, pageSize = 10, keyword?: string) {
    const qb = this.customerModel.createQueryBuilder('c');
    if (keyword) {
      qb.where('c.customerName LIKE :keyword OR c.customerCode LIKE :keyword', { keyword: `%${keyword}%` });
    }
    const [list, total] = await qb.skip((page - 1) * pageSize).take(pageSize).getManyAndCount();
    return { list, total, page, pageSize };
  }

  async findCustomerById(id: number) {
    return this.customerModel.findOne({ where: { id } });
  }

  async createCustomer(data: Partial<Customer>) {
    const entity = this.customerModel.create(data);
    return this.customerModel.save(entity);
  }

  async updateCustomer(id: number, data: Partial<Customer>) {
    await this.customerModel.update(id, data);
    return { success: true };
  }

  async deleteCustomer(id: number) {
    await this.customerModel.delete(id);
    return { success: true };
  }
}
