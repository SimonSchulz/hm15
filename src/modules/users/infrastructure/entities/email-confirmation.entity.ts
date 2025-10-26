import { Entity, Column, PrimaryGeneratedColumn, OneToOne } from 'typeorm';
import { UserEntity } from './user.entity';
import { Exclude } from 'class-transformer';

@Entity('email_confirmations')
export class EmailConfirmationEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid', nullable: true })
  confirmationCode!: string | null;

  @Column({ type: 'timestamp', nullable: true })
  expirationDate!: Date | null;

  @Column({ default: false })
  isConfirmed!: boolean;

  @OneToOne(() => UserEntity, (user) => user.emailConfirmation)
  @Exclude()
  user!: UserEntity;
}
