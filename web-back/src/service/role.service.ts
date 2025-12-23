import { Provide, Init } from '@midwayjs/core';
import { InjectEntityModel } from '@midwayjs/typeorm';
import { Repository } from 'typeorm';
import { Role } from '../entity/role.entity';

@Provide()
export class RoleService {
  @InjectEntityModel(Role)
  roleModel: Repository<Role>;

  // 初始化默认角色
  @Init()
  async init() {
    const count = await this.roleModel.count();
    if (count === 0) {
      // 创建默认角色
      const defaultRoles = [
        {
          code: 'admin',
          name: '管理员',
          description: '系统管理员，拥有所有权限',
          permissions: JSON.stringify([1, 2, 21, 22, 3, 31, 32, 33, 4, 41, 42, 5, 51, 52, 6, 61, 62, 7, 8, 9, 91, 92, 93, 10, 101, 102, 103]),
          menus: JSON.stringify(['dashboard', 'goods', 'inventory', 'inbound', 'outbound', 'warehouse', 'supplier', 'customer', 'report', 'system']),
          routes: JSON.stringify(['/dashboard', '/goods/list', '/goods/category', '/inventory/list', '/inventory/warning', '/inventory/check', '/inbound/create', '/inbound/list', '/outbound/create', '/outbound/list', '/warehouse/list', '/warehouse/location', '/supplier', '/customer', '/report/inbound', '/report/outbound', '/report/inventory', '/system/user', '/system/role', '/system/log']),
          status: 1
        },
        {
          code: 'warehouse',
          name: '仓管员',
          description: '仓库管理员，负责仓库日常管理',
          permissions: JSON.stringify([1, 2, 21, 22, 3, 31, 32, 33, 4, 41, 42, 5, 51, 52, 6, 61, 62, 7, 8, 9, 91, 92, 93]),
          menus: JSON.stringify(['dashboard', 'goods', 'inventory', 'inbound', 'outbound', 'warehouse', 'supplier', 'customer', 'report']),
          routes: JSON.stringify(['/dashboard', '/goods/list', '/goods/category', '/inventory/list', '/inventory/warning', '/inventory/check', '/inbound/create', '/inbound/list', '/outbound/create', '/outbound/list', '/warehouse/list', '/warehouse/location', '/supplier', '/customer', '/report/inbound', '/report/outbound', '/report/inventory']),
          status: 1
        },
        {
          code: 'operator',
          name: '操作员',
          description: '普通操作员，负责出入库操作',
          permissions: JSON.stringify([1, 3, 31, 4, 41, 42, 5, 51, 52]),
          menus: JSON.stringify(['dashboard', 'inventory', 'inbound', 'outbound']),
          routes: JSON.stringify(['/dashboard', '/inventory/list', '/inbound/create', '/inbound/list', '/outbound/create', '/outbound/list']),
          status: 1
        }
      ];
      
      for (const role of defaultRoles) {
        const entity = this.roleModel.create(role);
        await this.roleModel.save(entity);
      }
    }
  }

  async findAll() {
    const list = await this.roleModel.find({ order: { id: 'ASC' } });
    // 解析 JSON 字段
    return list.map(role => ({
      ...role,
      permissions: role.permissions ? JSON.parse(role.permissions) : [],
      menus: role.menus ? JSON.parse(role.menus) : [],
      routes: role.routes ? JSON.parse(role.routes) : []
    }));
  }

  async findById(id: number) {
    const role = await this.roleModel.findOne({ where: { id } });
    if (role) {
      return {
        ...role,
        permissions: role.permissions ? JSON.parse(role.permissions) : [],
        menus: role.menus ? JSON.parse(role.menus) : [],
        routes: role.routes ? JSON.parse(role.routes) : []
      };
    }
    return null;
  }

  async findByCode(code: string) {
    const role = await this.roleModel.findOne({ where: { code } });
    if (role) {
      return {
        ...role,
        permissions: role.permissions ? JSON.parse(role.permissions) : [],
        menus: role.menus ? JSON.parse(role.menus) : [],
        routes: role.routes ? JSON.parse(role.routes) : []
      };
    }
    return null;
  }

  async create(data: any) {
    const entity = this.roleModel.create({
      ...data,
      permissions: data.permissions ? JSON.stringify(data.permissions) : '[]',
      menus: data.menus ? JSON.stringify(data.menus) : '[]',
      routes: data.routes ? JSON.stringify(data.routes) : '[]'
    });
    return this.roleModel.save(entity);
  }

  async update(id: number, data: any) {
    const updateData: any = { ...data };
    if (data.permissions) {
      updateData.permissions = JSON.stringify(data.permissions);
    }
    if (data.menus) {
      updateData.menus = JSON.stringify(data.menus);
    }
    if (data.routes) {
      updateData.routes = JSON.stringify(data.routes);
    }
    await this.roleModel.update(id, updateData);
    return { success: true };
  }

  async updatePermissions(id: number, permissions: number[], menus: string[], routes: string[]) {
    await this.roleModel.update(id, {
      permissions: JSON.stringify(permissions),
      menus: JSON.stringify(menus),
      routes: JSON.stringify(routes)
    });
    return { success: true };
  }

  async delete(id: number) {
    await this.roleModel.delete(id);
    return { success: true };
  }
}
