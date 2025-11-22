import { DataSource } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { config } from 'dotenv';

// Load environment variables for CLI usage
config();

const configService = new ConfigService();

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: configService.get('DB_HOST', 'localhost'),
  port: configService.get('DB_PORT', 5432),
  username: configService.get('DB_USERNAME', 'user'),
  password: configService.get('DB_PASSWORD', 'password'),
  database: configService.get('DB_DATABASE', 'multivendor'),
  entities: [__dirname + '/../**/*.entity{.ts,.js}'],
  migrations: [__dirname + '/migrations/*{.ts,.js}'],
  // Disable auto-sync to prevent conflicts with manual migrations
  synchronize: false,
  logging: configService.get('NODE_ENV') === 'development',
  // PostgreSQL specific settings
  ssl: configService.get('DB_SSL') === 'true' ? { rejectUnauthorized: false } : false,
});
