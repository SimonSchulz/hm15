import { Entity, Column, PrimaryGeneratedColumn, OneToOne } from 'typeorm';
import { UserEntity } from './user.entity';
import { Exclude } from 'class-transformer';

@Entity('password_recoveries')
export class PasswordRecoveryEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid', nullable: true })
  recoveryCode!: string | null;

  @Column({ type: 'timestamp', nullable: true })
  expirationDate!: Date | null;

  @OneToOne(() => UserEntity, (user) => user.passwordRecovery)
  @Exclude()
  user!: UserEntity;
}
