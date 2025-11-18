import { PlayerProgressEntity } from '../entities/player-progress.entity';
import { AnswerStatuses } from './answer-statuses.enum';
import { PlayerAnswerEntity } from '../entities/player-answer.entity';
import { QuizQuestionEntity } from '../entities/quiz-question.entity';

export interface PlayerProgressRecord {
  progressEntity: PlayerProgressEntity;
  answersCount: number;
  lastAnswerAt: Date | null;
  correctCount: number;
}

export interface NextQuestionData {
  question: QuizQuestionEntity;
  index: number;
}

export interface ValidatedAnswerResult {
  progress: PlayerProgressEntity;
  nextQuestion: NextQuestionData;
  answerStatus: AnswerStatuses;
}

export interface SavedAnswerResult {
  savedAnswer: PlayerAnswerEntity;
  updatedProgress: PlayerProgressEntity;
}

export interface GameFinishDecision {
  shouldFinish: boolean;
  giveBonus: boolean;
  bonusReceiver: PlayerProgressEntity | null;
}
