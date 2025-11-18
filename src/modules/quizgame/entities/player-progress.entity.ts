import {
  Entity,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
  Column,
  OneToMany,
} from 'typeorm';
import { PairEntity } from './pair.entity';
import { PlayerAnswerEntity } from './player-answer.entity';
import { UserEntity } from '../../users/infrastructure/entities/user.entity';

@Entity('player_progress')
export class PlayerProgressEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => PairEntity, (pair) => pair.progresses)
  @JoinColumn({ name: 'pair_id' })
  pair!: PairEntity;

  @ManyToOne(() => UserEntity)
  @JoinColumn({ name: 'player_id' })
  player!: UserEntity;

  @Column({ default: 0 })
  score!: number;

  @OneToMany(() => PlayerAnswerEntity, (answer) => answer.progress)
  answers!: PlayerAnswerEntity[];
}
