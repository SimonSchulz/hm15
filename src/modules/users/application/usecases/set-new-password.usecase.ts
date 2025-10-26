import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { UsersRepository } from '../../infrastructure/repositories/users.repository';
import { UserEntity } from '../../infrastructure/entities/user.entity';
import * as crypto from 'crypto';

export class SetNewPasswordCommand {
  constructor(
    public readonly passwordHash: string,
    public readonly recoveryCode: string,
  ) {}
}

@CommandHandler(SetNewPasswordCommand)
export class SetNewPasswordHandler
  implements ICommandHandler<SetNewPasswordCommand>
{
  constructor(private readonly usersRepository: UsersRepository) {}

  async execute(command: SetNewPasswordCommand): Promise<boolean> {
    const { passwordHash, recoveryCode } = command;

    const user: UserEntity | null =
      await this.usersRepository.findByRecoveryCode(recoveryCode);
    if (!user) return false;

    const recovery = user.passwordRecovery;

    if (
      !recovery ||
      (recovery.expirationDate && recovery.expirationDate < new Date())
    ) {
      return false;
    }

    // Обновляем пароль напрямую
    user.passwordHash = passwordHash;

    // Сбрасываем код восстановления
    recovery.recoveryCode = null;
    recovery.expirationDate = null;

    // Сохраняем через репозиторий TypeORM
    await this.usersRepository.save(user);

    return true;
  }
}
