import { BadRequestException, Injectable } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { UsersRepository } from '../../infrastructure/repositories/users.repository';
import { UserEntity } from '../../infrastructure/entities/user.entity';

export class UpdateConfirmationEmailCommand {
  constructor(public readonly email: string) {}
}

@CommandHandler(UpdateConfirmationEmailCommand)
@Injectable()
export class UpdateConfirmationEmailHandler
  implements ICommandHandler<UpdateConfirmationEmailCommand, string | false>
{
  constructor(private readonly usersRepository: UsersRepository) {}

  async execute(
    command: UpdateConfirmationEmailCommand,
  ): Promise<string | false> {
    const { email } = command;

    const user: UserEntity | null =
      await this.usersRepository.findByLoginOrEmail(email);
    if (!user) return false;

    if (user.emailConfirmation.isConfirmed) {
      throw new BadRequestException('email already confirmed');
    }

    // Генерация кода и обновление даты
    const expiration = new Date();
    expiration.setMinutes(expiration.getMinutes() + 10);
    user.emailConfirmation.confirmationCode = crypto.randomUUID();
    user.emailConfirmation.expirationDate = expiration;

    await this.usersRepository.save(user); // через TypeORM

    return user.emailConfirmation.confirmationCode;
  }
}
