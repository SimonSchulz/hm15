import { QueryHandler, IQueryHandler } from '@nestjs/cqrs';
import { PairEntity } from '../../../entities/pair.entity';
import { PairGameQuizQueryRepository } from '../../../infrastructure/pair-game-quiz-query.repository';
export class GetCurrentGameQuery {
  constructor(public readonly userId: string) {}
}

@QueryHandler(GetCurrentGameQuery)
export class GetCurrentGameUseCase
  implements IQueryHandler<GetCurrentGameQuery, PairEntity | null>
{
  constructor(private readonly queryRepo: PairGameQuizQueryRepository) {}

  public async execute(query: GetCurrentGameQuery): Promise<PairEntity | null> {
    return await this.queryRepo.findCurrentUserGame(query.userId);
  }
}
