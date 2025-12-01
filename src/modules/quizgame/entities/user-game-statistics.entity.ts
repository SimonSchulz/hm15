import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { UserEntity } from '../../users/infrastructure/entities/user.entity';

@Entity('user_game_statistics')
@Index(['userId'], { unique: true })
@Index(['gamesCount']) // для сортировки
@Index(['sumScore']) // для сортировки
@Index(['winsCount'])
export class UserGameStatisticsEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'user_id' })
  userId!: string;

  @Column({ name: 'games_count', default: 0, type: 'int' })
  gamesCount!: number;

  @Column({ name: 'sum_score', default: 0, type: 'int' })
  sumScore!: number;

  @Column({ name: 'wins_count', default: 0, type: 'int' })
  winsCount!: number;

  @Column({ name: 'losses_count', default: 0, type: 'int' })
  lossesCount!: number;

  @Column({ name: 'draws_count', default: 0, type: 'int' })
  drawsCount!: number;

  // Вычисляемое поле для среднего счета (опционально)
  get avgScores(): number {
    return this.gamesCount > 0
      ? Number((this.sumScore / this.gamesCount).toFixed(2))
      : 0;
  }

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  @OneToOne(() => UserEntity, (user) => user.statistics, {
    onDelete: 'CASCADE', // удаляет статистику при удалении пользователя
    eager: true, // автоматически загружает пользователя
  })
  @JoinColumn({ name: 'user_id' })
  user!: UserEntity;
}
