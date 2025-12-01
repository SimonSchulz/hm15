import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { PairEntity } from '../../../entities/pair.entity';
import { PairGameQuizQueryRepository } from '../../../infrastructure/pair-game-quiz-query.repository';

export class GetGameByIdQuery {
  constructor(
    public readonly gameId: string,
    public readonly userId: string,
  ) {}
}

@QueryHandler(GetGameByIdQuery)
export class GetGameByIdUseCase
  implements IQueryHandler<GetGameByIdQuery, PairEntity>
{
  constructor(private readonly queryRepo: PairGameQuizQueryRepository) {}

  public async execute(query: GetGameByIdQuery): Promise<PairEntity> {
    const { gameId, userId } = query;

    const game: PairEntity | null = await this.queryRepo.findGameById(gameId);
    if (!game) {
      throw new NotFoundException('Game not found');
    }

    const isPlayer: boolean =
      String(game.firstPlayer?.id) === String(userId) ||
      (game.secondPlayer != null &&
        String(game.secondPlayer.id) === String(userId));

    if (!isPlayer) {
      throw new ForbiddenException('User is not participant of this game');
    }

    return game;
  }
}
