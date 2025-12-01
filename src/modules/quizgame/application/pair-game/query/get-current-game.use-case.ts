import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { NotFoundException } from '@nestjs/common';
import { PairEntity } from '../../../entities/pair.entity';
import { PairGameQuizQueryRepository } from '../../../infrastructure/pair-game-quiz-query.repository';

export class GetCurrentGameQuery {
  constructor(public readonly userId: string) {}
}

@QueryHandler(GetCurrentGameQuery)
export class GetCurrentGameUseCase
  implements IQueryHandler<GetCurrentGameQuery, PairEntity>
{
  constructor(private readonly queryRepo: PairGameQuizQueryRepository) {}

  public async execute(query: GetCurrentGameQuery): Promise<PairEntity> {
    const game = await this.queryRepo.findCurrentUserGame(query.userId);
    if (!game) throw new NotFoundException('No active game for user');
    return game;
  }
}
