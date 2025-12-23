import { MidwayConfig } from '@midwayjs/core';

export default {
  keys: 'warehouse-2025',
  koa: {
    port: 7001,
  },
  typeorm: {
    dataSource: {
      default: {
        type: 'mysql',
        host: '127.0.0.1',
        port: 3306,
        username: 'username',
        password: 'root123456',
        database: 'warehouse_db',
        synchronize: true,
        logging: false,
        entities: ['**/entity/*.entity{.ts,.js}'],
        timezone: '+08:00',
      },
    },
  },
  jwt: {
    secret: 'warehouse-jwt-secret-2025',
    expiresIn: '7d',
  },
} as MidwayConfig;
