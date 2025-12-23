import { Provide } from '@midwayjs/core';
import { InjectEntityModel } from '@midwayjs/typeorm';
import { Repository } from 'typeorm';
import { Goods, Category } from '../entity/goods.entity';

@Provide()
export class GoodsService {
  @InjectEntityModel(Goods)
  goodsModel: Repository<Goods>;

  @InjectEntityModel(Category)
  categoryModel: Repository<Category>;

  // 货物
  async findAllGoods(page = 1, pageSize = 10, keyword?: string, categoryId?: number) {
    const qb = this.goodsModel.createQueryBuilder('g');
    if (keyword) {
      qb.where('g.goodsName LIKE :keyword OR g.goodsCode LIKE :keyword', { keyword: `%${keyword}%` });
    }
    if (categoryId) {
      qb.andWhere('g.categoryId = :categoryId', { categoryId });
    }
    const [list, total] = await qb.skip((page - 1) * pageSize).take(pageSize).getManyAndCount();
    return { list, total, page, pageSize };
  }

  async findGoodsById(id: number) {
    return this.goodsModel.findOne({ where: { id } });
  }

  async createGoods(data: Partial<Goods>) {
    const entity = this.goodsModel.create(data);
    return this.goodsModel.save(entity);
  }

  async updateGoods(id: number, data: Partial<Goods>) {
    await this.goodsModel.update(id, data);
    return { success: true };
  }

  async deleteGoods(id: number) {
    await this.goodsModel.delete(id);
    return { success: true };
  }

  // 分类
  async findAllCategories() {
    return this.categoryModel.find({ order: { sort: 'ASC' } });
  }

  async findCategoryById(id: number) {
    return this.categoryModel.findOne({ where: { id } });
  }

  async createCategory(data: Partial<Category>) {
    const entity = this.categoryModel.create(data);
    return this.categoryModel.save(entity);
  }

  async updateCategory(id: number, data: Partial<Category>) {
    await this.categoryModel.update(id, data);
    return { success: true };
  }

  async deleteCategory(id: number) {
    await this.categoryModel.delete(id);
    return { success: true };
  }
}
