import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';
// @ts-ignore - Ignore missing types for pg since we just pass it to dialectModule
import pg from 'pg';

dotenv.config();

// Use DATABASE_URL (Neon.tech / production) or individual vars (local dev)
if (!process.env.DATABASE_URL && process.env.NODE_ENV === 'production') {
  console.warn('⚠️ AVISO: DATABASE_URL não encontrada em ambiente de produção!');
}
const sequelize = process.env.DATABASE_URL
  ? new Sequelize(process.env.DATABASE_URL, {
      dialect: 'postgres',
      dialectModule: pg,
      logging: false,
      dialectOptions: {
        ssl: {
          require: true,
          rejectUnauthorized: false, // required for Neon.tech
        },
      },
      pool: {
        max: 3, // keep low for serverless environments
        min: 0,
        acquire: 30000,
        idle: 10000,
      },
      define: {
        timestamps: true,
        underscored: true,
      },
    })
  : new Sequelize({
      dialect: 'postgres',
      dialectModule: pg,
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432'),
      database: process.env.DB_NAME || 'politica_crm',
      username: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'postgres',
      logging: process.env.NODE_ENV === 'development' ? console.log : false,
      pool: { max: 10, min: 0, acquire: 30000, idle: 10000 },
      define: { timestamps: true, underscored: true },
    });

export default sequelize;