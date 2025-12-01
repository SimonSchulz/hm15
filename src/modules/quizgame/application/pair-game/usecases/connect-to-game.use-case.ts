import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { ForbiddenException } from '@nestjs/common';
import { PairEntity } from '../../../entities/pair.entity';
import { PairGameQuizRepository } from '../../../infrastructure/pair-game-quiz.repository';

export class ConnectToGameCommand {
  constructor(public readonly userId: string) {}
}

@CommandHandler(ConnectToGameCommand)
export class ConnectToGameUseCase
  implements ICommandHandler<ConnectToGameCommand, PairEntity>
{
  constructor(private readonly repo: PairGameQuizRepository) {}

  public async execute(command: ConnectToGameCommand): Promise<PairEntity> {
    // Проверка: не должен подключаться к новой игре, если уже есть активная или ожидающая подключение
    const activeGame = await this.repo.findActiveOrPendingGameByUser(
      command.userId,
    );
    if (activeGame) {
      throw new ForbiddenException('User already in active game');
    }

    // Если у пользователя уже есть игра в статусе PendingSecondPlayer как firstPlayer - вернуть её
    const pendingGame = await this.repo.findPendingByFirstPlayer(
      command.userId,
    );
    if (pendingGame) {
      return pendingGame;
    }

    // Создать новую игру или присоединиться к существующей ожидающей
    return await this.repo.createOrJoinPair(command.userId);
  }
}
