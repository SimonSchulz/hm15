import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  OneToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { EmailConfirmationEntity } from './email-confirmation.entity';
import { PasswordRecoveryEntity } from './password-recovery.entity';
import { PlayerProgressEntity } from '../../../quizgame/entities/player-progress.entity';
import { UserGameStatisticsEntity } from 'src/modules/quizgame/entities/user-game-statistics.entity';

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

  @OneToOne(() => UserGameStatisticsEntity, (stats) => stats.user)
  statistics?: UserGameStatisticsEntity;
}
