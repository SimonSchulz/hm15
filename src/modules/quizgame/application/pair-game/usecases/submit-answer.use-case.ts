import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { PairGameQuizRepository } from '../../../infrastructure/pair-game-quiz.repository';
import { PairGameQuizQueryRepository } from '../../../infrastructure/pair-game-quiz-query.repository';
import { PairGameQuizStatsRepository } from '../../../infrastructure/pair-game-quiz-stats.repository';
import { PairEntity } from '../../../entities/pair.entity';
import { PlayerAnswerEntity } from '../../../entities/player-answer.entity';
import { PlayerProgressEntity } from '../../../entities/player-progress.entity';
import { AnswerStatuses } from '../../../dto/answer-statuses.enum';
import { GameStatuses } from '../../../dto/game-statuses.enum';
import { PairQuestionEntity } from '../../../entities/pair-question.entity';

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
    private readonly statsRepo: PairGameQuizStatsRepository,
  ) {}

  public async execute(
    command: SubmitAnswerCommand,
  ): Promise<PlayerAnswerEntity> {
    const { userId, answer } = command;

    // 1. Загружаем игру
    const game: PairEntity = await this.loadGame(userId);

    // 2. Берём текущий прогресс игрока
    const progress: PlayerProgressEntity | null =
      await this.repo.findProgressByPlayerAndGame(userId, game.id);

    if (!progress) throw new NotFoundException('Player progress not found');

    progress.answers = progress.answers ?? [];

    // 3. Проверяем, что игрок еще не ответил на все вопросы
    if (progress.answers.length >= game.questions.length) {
      throw new ForbiddenException('Player has already answered all questions');
    }

    // 4. Определяем следующий вопрос
    const nextQuestion = this.getNextQuestion(game, progress);

    // 5. Проверяем ответ
    const answerStatus = nextQuestion.question.correctAnswers.includes(answer)
      ? AnswerStatuses.Correct
      : AnswerStatuses.Incorrect;

    // 6. Создаём новую сущность ответа
    const answerEntity = new PlayerAnswerEntity();
    answerEntity.progress = progress;
    answerEntity.question = nextQuestion.question;
    answerEntity.answerStatus = answerStatus;
    answerEntity.addedAt = new Date();

    const savedAnswer = await this.repo.savePlayerAnswer(answerEntity);

    // 7. Обновляем прогресс
    progress.answers.push(savedAnswer);
    if (answerStatus === AnswerStatuses.Correct) {
      progress.score = (progress.score ?? 0) + 1;
    }

    await this.repo.savePlayerProgress(progress);

    // 8. Перезагружаем игру с актуальными данными
    const reloadedGame = await this.reloadGame(game.id);

    // 9. Получаем прогрессы обоих игроков
    const [currentPlayerProgress, opponentProgress] = this.getPlayersProgresses(
      reloadedGame,
      userId,
    );

    // 10. Проверяем, завершены ли все вопросы текущим игроком
    const allQuestionsAnsweredByCurrentPlayer =
      currentPlayerProgress.answers.length >= reloadedGame.questions.length;

    // 11. Если текущий игрок ответил на все вопросы
    if (allQuestionsAnsweredByCurrentPlayer && opponentProgress) {
      // Проверяем, ответил ли оппонент на все вопросы
      const allQuestionsAnsweredByOpponent =
        opponentProgress.answers.length >= reloadedGame.questions.length;

      // Если оппонент тоже ответил на все вопросы - завершаем игру
      if (allQuestionsAnsweredByOpponent) {
        await this.finishGameWithBonus(reloadedGame);
      } else {
        // Если оппонент еще не ответил на все вопросы - запускаем таймер на 10 секунд
        await this.scheduleGameCompletion(reloadedGame.id);
      }
    }

    return savedAnswer;
  }

  private async scheduleGameCompletion(gameId: string): Promise<void> {
    // Устанавливаем таймер на 10 секунд
    setTimeout(async () => {
      try {
        // Получаем актуальное состояние игры
        const game = await this.queryRepo.findGameById(gameId);
        if (!game || game.status !== GameStatuses.Active) {
          return; // Игра уже завершена или не найдена
        }

        // Загружаем полные данные игры
        const fullGame = await this.reloadGame(gameId);

        // Получаем прогрессы обоих игроков
        const [player1Progress, player2Progress] = fullGame.progresses;

        // Проверяем, ответил ли второй игрок на все вопросы за это время
        const allQuestionsAnsweredByPlayer1 =
          player1Progress.answers.length >= fullGame.questions.length;
        const allQuestionsAnsweredByPlayer2 =
          player2Progress.answers.length >= fullGame.questions.length;

        // Если оба игрока уже ответили на все вопросы - завершаем игру
        if (allQuestionsAnsweredByPlayer1 && allQuestionsAnsweredByPlayer2) {
          await this.finishGameWithBonus(fullGame);
          return;
        }

        // Определяем, какой игрок не ответил на все вопросы
        const playerToComplete = !allQuestionsAnsweredByPlayer1
          ? player1Progress
          : player2Progress;

        // Сортируем вопросы по порядку
        const sortedQuestions = fullGame.questions.sort(
          (a: PairQuestionEntity, b: PairQuestionEntity) =>
            a.orderIndex - b.orderIndex,
        );

        // Добавляем недостающие ответы как Incorrect для игрока, который не ответил
        for (
          let i = playerToComplete.answers.length;
          i < sortedQuestions.length;
          i++
        ) {
          const question = sortedQuestions[i];

          const fakeAnswer = new PlayerAnswerEntity();
          fakeAnswer.progress = playerToComplete;
          fakeAnswer.question = question.question;
          fakeAnswer.answerStatus = AnswerStatuses.Incorrect;
          fakeAnswer.addedAt = new Date();

          await this.repo.savePlayerAnswer(fakeAnswer);
          playerToComplete.answers.push(fakeAnswer);
        }

        // Сохраняем обновленный прогресс
        await this.repo.savePlayerProgress(playerToComplete);

        // Завершаем игру с учетом бонуса скорости
        const updatedGame = await this.reloadGame(gameId);
        await this.finishGameWithBonus(updatedGame);
      } catch (error) {
        console.error('Error in game completion timer:', error);
      }
    }, 10000); // 10 секунд
  }

  private async finishGameWithBonus(game: PairEntity): Promise<void> {
    // Проверяем, что оба игрока ответили на все вопросы
    const [player1Progress, player2Progress] = game.progresses;
    const totalQuestions = game.questions.length;

    const bothPlayersFinished =
      player1Progress.answers.length === totalQuestions &&
      player2Progress.answers.length === totalQuestions;

    if (!bothPlayersFinished) {
      return; // Игра еще не должна завершаться
    }

    // Добавляем бонус скорости
    this.addSpeedBonus(game);

    // Обновляем статус игры
    game.status = GameStatuses.Finished;
    game.finishGameDate = new Date();

    // Сохраняем изменения в игре
    await this.repo.updatePair(game);

    // Сохраняем прогрессы игроков
    await Promise.all(
      game.progresses.map((p) => this.repo.savePlayerProgress(p)),
    );

    // Обновляем статистику игроков
    const [p1, p2] = game.progresses;
    await this.statsRepo.updateStatsAfterGameFinished(
      p1.player.id,
      p1.score,
      p2.score,
    );
    await this.statsRepo.updateStatsAfterGameFinished(
      p2.player.id,
      p2.score,
      p1.score,
    );
  }

  private addSpeedBonus(game: PairEntity): void {
    const [p1, p2] = game.progresses;

    // Проверяем, что оба игрока ответили на все вопросы
    if (
      p1.answers.length !== game.questions.length ||
      p2.answers.length !== game.questions.length
    ) {
      return;
    }

    // Получаем время последнего ответа для каждого игрока
    const p1LastAnswerTime =
      p1.answers[p1.answers.length - 1]?.addedAt?.getTime();
    const p2LastAnswerTime =
      p2.answers[p2.answers.length - 1]?.addedAt?.getTime();

    // Если один из игроков не имеет времени последнего ответа, бонус не начисляем
    if (!p1LastAnswerTime || !p2LastAnswerTime) {
      return;
    }

    // Добавляем бонус игроку, который ответил быстрее
    if (p1LastAnswerTime < p2LastAnswerTime) {
      p1.score = (p1.score ?? 0) + 1;
      console.log(
        `Added speed bonus to player ${p1.player.id}. New score: ${p1.score}`,
      );
    } else if (p2LastAnswerTime < p1LastAnswerTime) {
      p2.score = (p2.score ?? 0) + 1;
      console.log(
        `Added speed bonus to player ${p2.player.id}. New score: ${p2.score}`,
      );
    }
    // Если время одинаковое - бонус не дается
  }

  // --------------------------
  // Вспомогательные методы
  // --------------------------

  private async loadGame(userId: string): Promise<PairEntity> {
    const game = await this.queryRepo.findCurrentUserGame(userId);

    if (!game || game.status !== GameStatuses.Active) {
      throw new ForbiddenException('No active game for user');
    }

    const isPlayer =
      game.firstPlayer?.id === userId || game.secondPlayer?.id === userId;

    if (!isPlayer) throw new ForbiddenException('User not participant');

    return game;
  }

  private getNextQuestion(
    game: PairEntity,
    progress: PlayerProgressEntity,
  ): PairQuestionEntity {
    const sorted = game.questions.sort(
      (a: PairQuestionEntity, b: PairQuestionEntity) =>
        a.orderIndex - b.orderIndex,
    );
    const answeredCount = progress.answers.length;

    const nextQuestion = sorted[answeredCount];

    if (!nextQuestion) {
      throw new ForbiddenException('All questions answered');
    }

    return nextQuestion;
  }

  private async reloadGame(gameId: string): Promise<PairEntity> {
    const game = await this.queryRepo.findGameById(gameId);
    if (!game) throw new NotFoundException('Game not found after save');

    // Подгружаем прогрессы с ответами
    game.progresses = await Promise.all(
      game.progresses.map((p) => this.repo.findProgressByIdWithAnswers(p.id)),
    );

    return game;
  }

  private getPlayersProgresses(
    game: PairEntity,
    currentUserId: string,
  ): [PlayerProgressEntity, PlayerProgressEntity | null] {
    const currentPlayerProgress = game.progresses.find(
      (p) => p.player.id === currentUserId,
    );

    if (!currentPlayerProgress) {
      throw new NotFoundException('Current player progress not found');
    }

    const opponentProgress =
      game.progresses.find((p) => p.player.id !== currentUserId) || null;

    return [currentPlayerProgress, opponentProgress];
  }
}
