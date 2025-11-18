import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { PairQuestionEntity } from './pair-question.entity';
import { PlayerProgressEntity } from './player-progress.entity';
import { GameStatuses } from '../dto/game-statuses.enum';
import { UserEntity } from '../../users/infrastructure/entities/user.entity';

@Entity('pairs')
export class PairEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({
    type: 'enum',
    enum: GameStatuses,
    default: GameStatuses.PendingSecondPlayer,
  })
  status!: GameStatuses;

  @CreateDateColumn({ name: 'pair_created_date' })
  pairCreatedDate!: Date;

  @Column({ name: 'start_game_date', nullable: true })
  startGameDate?: Date;

  @Column({ name: 'finish_game_date', nullable: true })
  finishGameDate?: Date;

  @ManyToOne(() => UserEntity)
  @JoinColumn({ name: 'first_player_id' })
  firstPlayer!: UserEntity;

  @ManyToOne(() => UserEntity, { nullable: true })
  @JoinColumn({ name: 'second_player_id' })
  secondPlayer?: UserEntity;

  @OneToMany(() => PairQuestionEntity, (pq) => pq.pair)
  questions!: PairQuestionEntity[];

  @OneToMany(() => PlayerProgressEntity, (pp) => pp.pair)
  progresses!: PlayerProgressEntity[];
}
