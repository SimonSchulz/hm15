import { PairEntity } from '../entities/pair.entity';
import { PlayerProgressEntity } from '../entities/player-progress.entity';
import { PlayerAnswerEntity } from '../entities/player-answer.entity';
import { PairQuestionEntity } from '../entities/pair-question.entity';
import { GameStatuses } from './game-statuses.enum';
import { AnswerStatuses } from './answer-statuses.enum';

export interface AnswerDto {
  questionId: string;
  answerStatus: AnswerStatuses;
  addedAt: string; // ISO
}

export interface PlayerProgressDto {
  player: {
    id: string;
    login: string;
  };
  score: number;
  answers: AnswerDto[];
}

export interface QuestionDto {
  id: string;
  body: string;
}

export interface GamePairDto {
  id: string;
  status: GameStatuses;
  firstPlayerProgress: PlayerProgressDto;
  secondPlayerProgress?: PlayerProgressDto | null;
  questions?: QuestionDto[] | null;
  pairCreatedDate: string; // ISO
  startGameDate?: string | null; // ISO
  finishGameDate?: string | null; // ISO
}

export function mapAnswerEntityToDto(answer: PlayerAnswerEntity): AnswerDto {
  return {
    questionId: String(answer.question.id),
    answerStatus: answer.answerStatus,
    addedAt: answer.addedAt.toISOString(),
  };
}

export function mapPlayerProgressEntityToDto(
  progress: PlayerProgressEntity,
): PlayerProgressDto {
  const answers: AnswerDto[] = Array.isArray(progress.answers)
    ? progress.answers.map(mapAnswerEntityToDto)
    : [];

  return {
    player: {
      id: String(progress.player.id),
      login: String(progress.player.login),
    },
    score: progress.score,
    answers,
  };
}

export function mapQuestionEntityToDto(
  pairQuestion: PairQuestionEntity,
): QuestionDto {
  return {
    id: String(pairQuestion.question.id),
    body: String(pairQuestion.question.body),
  };
}

export function mapPairEntityToDto(pair: PairEntity): GamePairDto {
  const firstProgress = pair.progresses?.find(
    (p) => String(p.player.id) === String(pair.firstPlayer.id),
  );
  const secondProgress =
    pair.secondPlayer != null
      ? (pair.progresses?.find(
          (p) => String(p.player.id) === String(pair.secondPlayer?.id),
        ) ?? null)
      : null;

  const questions: QuestionDto[] | null =
    pair.status === GameStatuses.PendingSecondPlayer
      ? null
      : Array.isArray(pair.questions)
        ? pair.questions.map(mapQuestionEntityToDto)
        : [];

  if (!firstProgress) {
    throw new Error('PairEntity must contain first player progress');
  }

  return {
    id: String(pair.id),
    status: pair.status,
    firstPlayerProgress: mapPlayerProgressEntityToDto(firstProgress),
    secondPlayerProgress: secondProgress
      ? mapPlayerProgressEntityToDto(secondProgress)
      : null,
    questions,
    pairCreatedDate: pair.pairCreatedDate.toISOString(),
    startGameDate: pair.startGameDate ? pair.startGameDate.toISOString() : null,
    finishGameDate: pair.finishGameDate
      ? pair.finishGameDate.toISOString()
      : null,
  };
}
