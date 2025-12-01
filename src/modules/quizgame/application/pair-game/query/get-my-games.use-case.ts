import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { GetGameQueryRepository } from '../../../infrastructure/get-game-query.repository';
import { PagedGamesDto } from '../../../dto/paged-game.dto';
import { MyGamesQueryParams } from '../../../dto/my-games-sort-by';

export class GetMyGamesQuery {
  constructor(
    public readonly query: MyGamesQueryParams,
    public readonly userId: string,
  ) {}
}

@QueryHandler(GetMyGamesQuery)
export class GetMyGamesUseCase implements IQueryHandler<GetMyGamesQuery> {
  constructor(private readonly queryRepo: GetGameQueryRepository) {}

  public async execute(command: GetMyGamesQuery): Promise<PagedGamesDto> {
    const { query, userId } = command;

    return this.queryRepo.getUserGames(userId, query);
  }
}
