import { InputUserDto } from '../../dto/user.input.dto';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { UsersRepository } from '../../infrastructure/repositories/users.repository';
import { BcryptService } from '../../../auth/application/bcrypt.service';
import { User } from '../../domain/entities/user.entity';
export class CreateUserCommand {
  constructor(
    public readonly dto: InputUserDto,
    public readonly admin?: boolean,
  ) {}
}
@CommandHandler(CreateUserCommand)
export class CreateUserHandler
  implements ICommandHandler<CreateUserCommand, string>
{
  constructor(
    private readonly usersRepository: UsersRepository,
    private readonly bcryptService: BcryptService,
  ) {}

  async execute(command: CreateUserCommand): Promise<string> {
    const { dto, admin } = command;
    dto.password = await this.bcryptService.generateHash(dto.password);
    const user = User.createUser(dto.login, dto.email, dto.password, admin);
    return this.usersRepository.create(user);
  }
}
