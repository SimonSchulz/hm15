import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { UsersTopResponseDto } from '../../../dto/user-stats.dto';
import { PairGameQuizStatsRepository } from '../../../infrastructure/pair-game-quiz-stats.repository';
import { UsersTopQueryParams } from '../../../dto/top-query-params';

export class GetUsersTopQuery {
  constructor(public readonly query: UsersTopQueryParams) {}
}
@QueryHandler(GetUsersTopQuery)
export class GetUsersTopQueryHandler
  implements IQueryHandler<GetUsersTopQuery>
{
  constructor(private readonly statsQueryRepo: PairGameQuizStatsRepository) {}

  async execute(command: GetUsersTopQuery): Promise<UsersTopResponseDto> {
    return this.statsQueryRepo.getUsersTop(command.query);
  }
}
