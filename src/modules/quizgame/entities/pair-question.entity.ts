import {
  Entity,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
  Column,
} from 'typeorm';
import { PairEntity } from './pair.entity';
import { QuizQuestionEntity } from './quiz-question.entity';

@Entity('pair_questions')
export class PairQuestionEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => PairEntity, (pair) => pair.questions)
  @JoinColumn({ name: 'pair_id' })
  pair!: PairEntity;

  @ManyToOne(() => QuizQuestionEntity)
  @JoinColumn({ name: 'question_id' })
  question!: QuizQuestionEntity;

  @Column({ name: 'order_index', nullable: true })
  orderIndex?: number;
}
