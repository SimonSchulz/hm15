import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { UserEntity } from '../../../../users/infrastructure/entities/user.entity';
import { PlayerAnswerEntity } from '../../../entities/player-answer.entity';
import { PairGameQuizRepository } from '../../../infrastructure/pair-game-quiz.repository';
import { PairGameQuizQueryRepository } from '../../../infrastructure/pair-game-quiz-query.repository';
import { PairEntity } from '../../../entities/pair.entity';
import { AnswerStatuses } from '../../../dto/answer-statuses.enum';
import { GameStatuses } from '../../../dto/game-statuses.enum';
import {
  GameFinishDecision,
  PlayerProgressRecord,
  ValidatedAnswerResult,
} from '../../../dto/submit-answer.types';

export class SubmitAnswerCommand {
  constructor(
    public readonly userId: string,
    public readonly answer: string,
  ) {}
}
@CommandHandler(SubmitAnswerCommand)
export class SubmitAnswerUseCase
  implements ICommandHandler<SubmitAnswerCommand, PlayerAnswerEntity>
{
  constructor(
    private readonly repo: PairGameQuizRepository,
    private readonly queryRepo: PairGameQuizQueryRepository,
  ) {}
  public async execute(
    command: SubmitAnswerCommand,
  ): Promise<PlayerAnswerEntity> {
    const game = await this.loadGame(command.userId);

    const validated = await this.validateAndPrepareAnswer(
      game,
      command.userId,
      command.answer,
    );

    const saved = await this.saveAnswer(validated);

    const reloadedGame = await this.reloadGame(game.id);

    const decision = this.computeGameFinish(reloadedGame);

    if (decision.shouldFinish) {
      await this.finishGame(reloadedGame, decision);
    }

    return saved;
  }
  private async loadGame(userId: string): Promise<PairEntity> {
    const game = await this.queryRepo.findCurrentUserGame(userId);

    if (!game || game.status !== GameStatuses.Active) {
      throw new ForbiddenException('No active game for user');
    }
    return game;
  }
  private async validateAndPrepareAnswer(
    game: PairEntity,
    userId: string,
    answer: string,
  ): Promise<ValidatedAnswerResult> {
    const progress = game.progresses?.find(
      (p) => String(p.player.id) === String(userId),
    );
    if (!progress) throw new NotFoundException('Player progress not found');

    const answeredCount = await this.queryRepo.getUserAnswersCount(
      game.id,
      userId,
    );

    const questions = game.questions ?? [];
    const next = questions[answeredCount];
    if (!next) {
      throw new ForbiddenException(
        'All questions answered or second player not connected',
      );
    }

    const answerStatus = next.question.correctAnswers.includes(answer)
      ? AnswerStatuses.Correct
      : AnswerStatuses.Incorrect;

    return {
      progress,
      nextQuestion: { question: next.question, index: answeredCount },
      answerStatus,
    };
  }
  private async saveAnswer(
    data: ValidatedAnswerResult,
  ): Promise<PlayerAnswerEntity> {
    const { progress, answerStatus, nextQuestion } = data;

    const answerEntity = new PlayerAnswerEntity();
    answerEntity.progress = progress;
    answerEntity.question = nextQuestion.question;
    answerEntity.answerStatus = answerStatus;

    const saved = await this.repo.savePlayerAnswer(answerEntity);

    if (answerStatus === AnswerStatuses.Correct) {
      progress.score = (progress.score ?? 0) + 1;
      await this.repo.savePlayerProgress(progress);
    }

    return saved;
  }
  private async reloadGame(gameId: string): Promise<PairEntity> {
    const game = await this.queryRepo.findGameById(gameId);
    if (!game) throw new NotFoundException('Game not found after save');
    return game;
  }
  private computeGameFinish(game: PairEntity): GameFinishDecision {
    const total = game.questions?.length ?? 0;

    if (!game.secondPlayer) {
      return { shouldFinish: false, giveBonus: false, bonusReceiver: null };
    }

    const records: PlayerProgressRecord[] = (game.progresses ?? []).map((p) => {
      const answers = p.answers ?? [];

      const lastAt =
        answers.length > 0 ? answers[answers.length - 1].addedAt : null;

      const correctCount = answers.filter(
        (a) => a.answerStatus === AnswerStatuses.Correct,
      ).length;

      return {
        progressEntity: p,
        answersCount: answers.length,
        lastAnswerAt: lastAt,
        correctCount,
      };
    });

    const bothFinished = records.every((r) => r.answersCount >= total);
    if (!bothFinished || total === 0) {
      return { shouldFinish: false, giveBonus: false, bonusReceiver: null };
    }

    const [p1, p2] = records;

    if (
      p1.lastAnswerAt &&
      p2.lastAnswerAt &&
      p1.lastAnswerAt.getTime() !== p2.lastAnswerAt.getTime()
    ) {
      const faster = p1.lastAnswerAt < p2.lastAnswerAt ? p1 : p2;

      if (faster.correctCount > 0) {
        return {
          shouldFinish: true,
          giveBonus: true,
          bonusReceiver: faster.progressEntity,
        };
      }
    }

    return { shouldFinish: true, giveBonus: false, bonusReceiver: null };
  }
  private async finishGame(
    game: PairEntity,
    decision: GameFinishDecision,
  ): Promise<void> {
    if (decision.giveBonus && decision.bonusReceiver) {
      decision.bonusReceiver.score = (decision.bonusReceiver.score ?? 0) + 1;
      await this.repo.savePlayerProgress(decision.bonusReceiver);
    }

    game.status = GameStatuses.Finished;
    game.finishGameDate = new Date();
    await this.repo.updatePair(game);
  }
}
