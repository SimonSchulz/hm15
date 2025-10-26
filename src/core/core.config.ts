import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  Min,
} from 'class-validator';
import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';

export enum Environments {
  DEVELOPMENT = 'development',
  STAGING = 'staging',
  PRODUCTION = 'production',
  TESTING = 'testing',
}

@Injectable()
export class CoreConfig {
  @IsNumber({}, { message: 'PORT must be a number, example: 3000' })
  @Min(1)
  port!: number;

  @IsEnum(Environments, {
    message:
      'NODE_ENV must be one of: development, staging, production, testing',
  })
  env!: Environments;

  @IsOptional()
  @IsBoolean({
    message: 'IS_SWAGGER_ENABLED must be a boolean, example: true or false',
  })
  isSwaggerEnabled?: boolean;

  @IsOptional()
  @IsBoolean({
    message: 'INCLUDE_TESTING_MODULE must be a boolean, example: true or false',
  })
  includeTestingModule?: boolean;

  @IsOptional()
  @IsBoolean({
    message:
      'SEND_INTERNAL_SERVER_ERROR_DETAILS must be a boolean, example: true or false',
  })
  sendInternalServerErrorDetails?: boolean;

  // PostgreSQL
  @IsNotEmpty({ message: 'DB_HOST must be set, example: localhost' })
  dbHost!: string;

  @IsNumber({}, { message: 'DB_PORT must be a number, example: 5432' })
  @Min(1)
  dbPort!: number;

  @IsNotEmpty({ message: 'DB_USER must be set, example: postgres' })
  dbUser!: string;

  @IsNotEmpty({ message: 'DB_PASSWORD must be set' })
  dbPassword!: string;

  @IsNotEmpty({ message: 'DB_NAME must be set, example: mydb' })
  dbName!: string;

  @IsBoolean({ message: 'DB_SYNC must be true or false' })
  dbSync!: boolean;

  @IsBoolean({ message: 'DB_LOGGING must be true or false' })
  dbLogging!: boolean;

  /**
   * Фабрика для создания и валидации конфига
   */
  static create(configService: ConfigService): CoreConfig {
    const plainConfig = {
      port: Number(configService.get('PORT')),
      env: configService.get<Environments>('NODE_ENV'),
      isSwaggerEnabled:
        configService.get('IS_SWAGGER_ENABLED') === 'true' ? true : false,
      includeTestingModule:
        configService.get('INCLUDE_TESTING_MODULE') === 'true' ? true : false,
      sendInternalServerErrorDetails:
        configService.get('SEND_INTERNAL_SERVER_ERROR_DETAILS') === 'true'
          ? true
          : false,
      dbHost: configService.get<string>('DB_HOST'),
      dbPort: Number(configService.get('DB_PORT')),
      dbUser: configService.get<string>('DB_USER'),
      dbPassword: configService.get<string>('DB_PASSWORD'),
      dbName: configService.get<string>('DB_NAME'),
      dbSync: configService.get('DB_SYNC') === 'true',
      dbLogging: configService.get('DB_LOGGING') === 'true',
    };

    const cfg = plainToInstance(CoreConfig, plainConfig, {
      enableImplicitConversion: true,
    });

    const errors = validateSync(cfg, { whitelist: true });
    if (errors.length > 0) {
      throw new Error(
        '❌ Invalid environment configuration: ' +
          JSON.stringify(errors, null, 2),
      );
    }

    return cfg;
  }
}
