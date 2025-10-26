import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserEntity } from '../entities/user.entity';
import { EmailConfirmationEntity } from '../entities/email-confirmation.entity';
import { PasswordRecoveryEntity } from '../entities/password-recovery.entity';
import { User } from '../../domain/entities/user.entity';

@Injectable()
export class UsersRepository {
  constructor(
    @InjectRepository(UserEntity)
    private userRepo: Repository<UserEntity>,

    @InjectRepository(EmailConfirmationEntity)
    private emailConfirmationRepo: Repository<EmailConfirmationEntity>,

    @InjectRepository(PasswordRecoveryEntity)
    private passwordRecoveryRepo: Repository<PasswordRecoveryEntity>,
  ) {}

  async findById(id: string): Promise<UserEntity> {
    const user = await this.userRepo.findOne({
      where: { id },
      relations: ['emailConfirmation', 'passwordRecovery'],
    });
    if (!user) throw new NotFoundException('user not found');
    return user;
  }
  async findByLoginOrEmail(loginOrEmail: string): Promise<UserEntity | null> {
    return this.userRepo.findOne({
      where: [{ login: loginOrEmail }, { email: loginOrEmail }],
    });
  }
  async findByRecoveryCode(recoveryCode: string): Promise<UserEntity | null> {
    return this.userRepo.findOne({
      relations: ['passwordRecovery', 'emailConfirmation'],
      where: { passwordRecovery: { recoveryCode } },
    });
  }

  async findByConfirmationCode(code: string): Promise<UserEntity | null> {
    return this.userRepo.findOne({
      relations: ['emailConfirmation', 'passwordRecovery'],
      where: { emailConfirmation: { confirmationCode: code } },
    });
  }

  async create(user: UserEntity): Promise<string> {
    const saved = await this.userRepo.save(user);
    return saved.id;
  }
  async save(user: UserEntity): Promise<UserEntity> {
    return this.userRepo.save(user);
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.userRepo.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException('user not exist');
    }
    return true;
  }
}
