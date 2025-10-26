import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { UsersRepository } from '../../infrastructure/repositories/users.repository';
import { UserEntity } from '../../infrastructure/entities/user.entity';

export class SetConfirmationEmailCommand {
  constructor(public readonly confirmationCode: string) {}
}

@CommandHandler(SetConfirmationEmailCommand)
export class SetConfirmationEmailHandler
  implements ICommandHandler<SetConfirmationEmailCommand>
{
  constructor(private readonly usersRepository: UsersRepository) {}

  async execute(command: SetConfirmationEmailCommand): Promise<boolean> {
    const { confirmationCode } = command;

    const user: UserEntity | null =
      await this.usersRepository.findByConfirmationCode(confirmationCode);

    if (!user) return false;

    const emailConfirmation = user.emailConfirmation;
    if (
      emailConfirmation.isConfirmed ||
      emailConfirmation.confirmationCode !== confirmationCode ||
      (emailConfirmation.expirationDate &&
        emailConfirmation.expirationDate < new Date())
    ) {
      return false;
    }

    emailConfirmation.isConfirmed = true;
    await this.usersRepository.save(user);

    return true;
  }
}
