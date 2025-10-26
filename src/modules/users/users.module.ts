import { Module } from '@nestjs/common';
import { UsersController } from './controllers/users.controller';
import { UsersQueryRepository } from './infrastructure/repositories/users.query.repository';
import { UsersRepository } from './infrastructure/repositories/users.repository';
import { BcryptService } from '../auth/application/bcrypt.service';
import { NodemailerService } from '../auth/application/nodemailer.service';
import { AuthController } from '../auth/controllers/auth.controller';
import { LocalStrategy } from '../auth/guards/local/local.strategy';
import { JwtStrategy } from '../auth/guards/bearer/jwt.strategy';
import { CqrsModule } from '@nestjs/cqrs';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { SessionsModule } from '../sessions/session.module';
import { PassportModule } from '@nestjs/passport';
import { CreateUserHandler } from './application/usecases/create-user.usecase';
import { DeleteUserHandler } from './application/usecases/delete-user.usecase';
import { SetConfirmationEmailHandler } from './application/usecases/set-confirmation-email.usecase';
import { SetNewPasswordHandler } from './application/usecases/set-new-password.usecase';
import { UpdateConfirmationEmailHandler } from './application/usecases/update-confirmation-email.usecase';
import { JwtModule } from '@nestjs/jwt';
import { RefreshTokenService } from '../auth/application/refresh-token.service';
import { RefreshTokenHandler } from '../auth/application/usecases/refresh-token.usecase';
import { LogoutHandler } from '../auth/application/usecases/logout.usecase';
import { BloggerPlatformConfig } from '../config/blogger-platform.config';
import { UserEntity } from './infrastructure/entities/user.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EmailConfirmationEntity } from './infrastructure/entities/email-confirmation.entity';
import { PasswordRecoveryEntity } from './infrastructure/entities/password-recovery.entity';
import { AuthService } from '../auth/application/auth.service';

const userUseCases = [
  CreateUserHandler,
  DeleteUserHandler,
  SetConfirmationEmailHandler,
  SetNewPasswordHandler,
  UpdateConfirmationEmailHandler,
];
const authUseCases = [LogoutHandler, RefreshTokenHandler];

@Module({
  imports: [
    CqrsModule,
    SessionsModule,
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forFeature([
      UserEntity,
      EmailConfirmationEntity,
      PasswordRecoveryEntity,
    ]),
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get<string>('ACCESS_TOKEN_SECRET'),
        signOptions: {
          expiresIn: configService.get<string>('AC_TIME'),
        },
      }),
    }),
  ],
  controllers: [UsersController, AuthController],
  providers: [
    BloggerPlatformConfig,
    ...userUseCases,
    ...authUseCases,
    UsersQueryRepository,
    UsersRepository,
    AuthService,
    BcryptService,
    NodemailerService,
    LocalStrategy,
    JwtStrategy,
    RefreshTokenService,
  ],
  exports: [
    UsersQueryRepository,
    UsersRepository,
    JwtModule,
    RefreshTokenService,
  ],
})
export class UsersModule {}
