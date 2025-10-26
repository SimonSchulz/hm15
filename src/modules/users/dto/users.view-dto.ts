import { UserEntity } from '../infrastructure/entities/user.entity';

export class UserViewDto {
  id!: string;
  login!: string;
  email!: string;
  createdAt!: string;

  static mapToView(user: UserEntity): UserViewDto {
    const dto = new UserViewDto();
    dto.id = user.id; // у TypeORM просто id
    dto.login = user.login;
    dto.email = user.email;
    dto.createdAt = user.createdAt.toISOString(); // преобразуем Date в строку
    return dto;
  }

  static mapToMe(user: UserEntity) {
    return {
      userId: user.id,
      login: user.login,
      email: user.email,
    };
  }
}
