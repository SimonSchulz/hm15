import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  OneToOne,
  JoinColumn,
} from 'typeorm';
import { EmailConfirmationEntity } from './email-confirmation.entity';
import { PasswordRecoveryEntity } from './password-recovery.entity';

@Entity('users')
export class UserEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ unique: true })
  login!: string;

  @Column({ unique: true })
  email!: string;

  @Column()
  passwordHash!: string;

  @CreateDateColumn()
  createdAt!: Date;

  @OneToOne(() => EmailConfirmationEntity, (ec) => ec.user, {
    cascade: true,
    eager: true,
  })
  @JoinColumn()
  emailConfirmation: EmailConfirmationEntity = new EmailConfirmationEntity();

  @OneToOne(() => PasswordRecoveryEntity, (pr) => pr.user, {
    cascade: true,
    eager: true,
  })
  @JoinColumn()
  passwordRecovery: PasswordRecoveryEntity = new PasswordRecoveryEntity();
}
