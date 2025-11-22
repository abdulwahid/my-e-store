import { Module, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ServeStaticModule } from '@nestjs/serve-static';
import { WinstonModule } from 'nest-winston';
import { join } from 'path';

// Logging and middleware
import { createLoggerConfig } from './common/config/logger.config';
import { RequestIdMiddleware } from './common/middleware/request-id.middleware';
import { LoggerService } from './common/services/logger.service';

// Core modules
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { AdminModule } from './admin/admin.module';

// Business modules
import { VendorsModule } from './vendors/vendors.module';
import { CategoriesModule } from './categories/categories.module';
import { MediaModule } from './media/media.module';
import { ProductsModule } from './products/products.module';
import { SkusModule } from './skus/skus.module';
import { InventoryModule } from './inventory/inventory.module';
import { CartsModule } from './carts/carts.module';
import { OrdersModule } from './orders/orders.module';
import { PaymentsModule } from './payments/payments.module';
import { CouponsModule } from './coupons/coupons.module';
import { ReviewsModule } from './reviews/reviews.module';
import { SearchModule } from './search/search.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { EmailsModule } from './emails/emails.module';
import { EmailTemplatesModule } from './email-templates/email-templates.module';
import { WebhooksModule } from './webhooks/webhooks.module';

// Common modules
import { HealthModule } from './health/health.module';

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    // Database
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get('DB_HOST', 'localhost'),
        port: config.get('DB_PORT', 5432),
        username: config.get('DB_USERNAME', 'user'),
        password: config.get('DB_PASSWORD', 'password'),
        database: config.get('DB_DATABASE', 'multivendor'),
        entities: [__dirname + '/**/*.entity{.ts,.js}'],
        // TEMPORARY: Enable auto-sync to create all tables from entities
        // TODO: Change back to false after tables are created
        synchronize: true,
        logging: config.get('NODE_ENV') === 'development',
        // PostgreSQL specific settings
        ssl: config.get('DB_SSL') === 'true' ? { rejectUnauthorized: false } : false,
      }),
    }),

    // Static file serving for uploads
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', 'uploads'),
      serveRoot: '/uploads',
    }),

    // Winston Logger
    WinstonModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const env = config.get('NODE_ENV', 'development');
        return createLoggerConfig(env);
      },
    }),

    // Rate limiting
    ThrottlerModule.forRoot([
      {
        ttl: 60000, // 1 minute
        limit: 100, // 100 requests per minute
      },
    ]),

    // Queue system - Disabled for development
    // BullModule.forRoot({
    //   redis: {
    //     host: process.env.REDIS_HOST || 'localhost',
    //     port: parseInt(process.env.REDIS_PORT || '6379'),
    //     password: process.env.REDIS_PASSWORD,
    //   },
    // }),

    // Core modules
    AuthModule,
    UsersModule,
    AdminModule,

    // Business modules
    VendorsModule,
    CategoriesModule,
    ProductsModule,
    SkusModule,
    InventoryModule,
    MediaModule,
    CartsModule,
    OrdersModule,
    PaymentsModule,
    CouponsModule,
    ReviewsModule,
    SearchModule,
    AnalyticsModule,
    EmailsModule,
    EmailTemplatesModule,
    WebhooksModule,

    // Common modules
    HealthModule,
  ],
  providers: [LoggerService],
  exports: [LoggerService],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    // Apply RequestId middleware to all routes
    consumer
      .apply(RequestIdMiddleware)
      .forRoutes('*');
  }
}