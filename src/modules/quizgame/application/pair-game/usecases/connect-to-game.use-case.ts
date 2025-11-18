import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { ForbiddenException } from '@nestjs/common';
import { PairEntity } from '../../../entities/pair.entity';
import { PairGameQuizRepository } from '../../../infrastructure/pair-game-quiz.repository';
import { PairGameQuizQueryRepository } from '../../../infrastructure/pair-game-quiz-query.repository';
import { RequestDataEntity } from '../../../../../core/dto/request.data.entity';

export class ConnectToGameCommand {
  constructor(public readonly user: RequestDataEntity) {}
}

@CommandHandler(ConnectToGameCommand)
export class ConnectToGameUseCase
  implements ICommandHandler<ConnectToGameCommand, PairEntity>
{
  constructor(
    private readonly repo: PairGameQuizRepository,
    private readonly queryRepo: PairGameQuizQueryRepository,
  ) {}

  public async execute(command: ConnectToGameCommand): Promise<PairEntity> {
    const { user } = command;

    const currentGame: PairEntity | null =
      await this.queryRepo.findCurrentUserGame(user.userId);
    if (currentGame) {
      throw new ForbiddenException('User already in active or pending game');
    }

    const pendingPair: PairEntity | null =
      await this.queryRepo.findPendingPair();

    if (pendingPair) {
      return await this.repo.connectToExistingGame(pendingPair.id, user.userId);
    } else {
      return await this.repo.createNewGame(user.userId);
    }
  }
}
