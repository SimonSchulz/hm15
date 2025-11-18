import { AnswerStatuses } from './answer-statuses.enum';
import { GameStatuses } from './game-statuses.enum';

export interface AnswerViewModel {
  questionId: string;
  answerStatus: AnswerStatuses;
  addedAt: string;
}

export interface PlayerViewModel {
  id: string;
  login: string;
}

export interface GamePlayerProgressViewModel {
  player: PlayerViewModel;
  score: number;
  answers: AnswerViewModel[];
}

export interface QuestionViewModel {
  id: string;
  body: string;
}

export interface GamePairViewModel {
  id: string;
  status: GameStatuses;
  pairCreatedDate: string;
  startGameDate: string | null;
  finishGameDate: string | null;
  firstPlayerProgress: GamePlayerProgressViewModel | null;
  secondPlayerProgress: GamePlayerProgressViewModel | null;
  questions: QuestionViewModel[] | null;
}
