// player-answer.entity.ts
import {
  Entity,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';
import { PlayerProgressEntity } from './player-progress.entity';
import { AnswerStatuses } from '../dto/answer-statuses.enum';
import { QuizQuestionEntity } from './quiz-question.entity';

@Entity('player_answers')
export class PlayerAnswerEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => PlayerProgressEntity, (progress) => progress.answers, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  @JoinColumn({ name: 'progress_id' })
  progress!: PlayerProgressEntity;

  @ManyToOne(() => QuizQuestionEntity, { eager: true })
  @JoinColumn({ name: 'question_id' })
  question!: QuizQuestionEntity;

  @Column({ type: 'enum', enum: AnswerStatuses })
  answerStatus!: AnswerStatuses;

  @CreateDateColumn({ name: 'added_at' })
  addedAt!: Date;
}
