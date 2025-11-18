import {
  Entity,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  Column,
} from 'typeorm';
import { PlayerProgressEntity } from './player-progress.entity';
import { QuizQuestionEntity } from './quiz-question.entity';
import { AnswerStatuses } from '../dto/answer-statuses.enum';

@Entity('player_answers')
export class PlayerAnswerEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => PlayerProgressEntity, (progress) => progress.answers)
  @JoinColumn({ name: 'progress_id' })
  progress!: PlayerProgressEntity;

  @ManyToOne(() => QuizQuestionEntity)
  @JoinColumn({ name: 'question_id' })
  question!: QuizQuestionEntity;

  @Column({ type: 'enum', enum: AnswerStatuses })
  answerStatus!: AnswerStatuses;

  @CreateDateColumn({ name: 'added_at' })
  addedAt!: Date;
}
