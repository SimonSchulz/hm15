import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { PairGameQuizStatsRepository } from '../../../infrastructure/pair-game-quiz-stats.repository';

export class GetMyStatisticQuery {
  constructor(public readonly userId: string) {}
}

@QueryHandler(GetMyStatisticQuery)
export class GetMyStatisticUseCase
  implements IQueryHandler<GetMyStatisticQuery>
{
  constructor(private readonly statsRepo: PairGameQuizStatsRepository) {}

  public async execute(query: GetMyStatisticQuery) {
    return this.statsRepo.getUserStatistics(query.userId);
  }
}
