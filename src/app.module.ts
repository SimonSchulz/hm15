import { Module, DynamicModule } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { CoreConfig } from './core/core.config';
import { TestingModule } from './modules/testing/testing.module';
import { UsersModule } from './modules/users/users.module';
import { BloggerPlatformModule } from './modules/blogger-platform/blogger-platform.module';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';
import { configModule } from './config-dynamic-module';
import { QuizModule } from './modules/quizgame/quizgame.module';
import { ScheduleModule } from '@nestjs/schedule';
@Module({
  imports: [
    ScheduleModule.forRoot(),
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([
      {
        ttl: 10,
        limit: 5,
      },
    ]),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get<string>('DB_HOST'),
        port: configService.get<number>('DB_PORT'),
        username: configService.get<string>('DB_USER'),
        password: configService.get<string>('DB_PASSWORD'),
        database: configService.get<string>('DB_NAME'),
        migrations: ['src/migrations/*.ts'],
        entities: [],
        synchronize: configService.get<boolean>('DB_SYNC') ?? false,
        autoLoadEntities: true,
        logging: configService.get<boolean>('DB_LOGGING') ?? false,
      }),
    }),
    UsersModule,
    BloggerPlatformModule,
    QuizModule,
    configModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {
  static forRoot(coreConfig: CoreConfig): DynamicModule {
    const dynamicImports = coreConfig.includeTestingModule
      ? [TestingModule]
      : [];
    return {
      module: AppModule,
      imports: dynamicImports,
    };
  }
}
