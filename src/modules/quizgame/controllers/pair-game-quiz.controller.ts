import {
  Controller,
  Get,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  UseGuards,
  Param,
  NotFoundException,
  ParseUUIDPipe,
  Query,
} from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { JwtAuthGuard } from '../../auth/guards/bearer/jwt-auth.guard';
import { ExtractUserFromRequest } from '../../../core/decorators/transform/extract-user-from-request.decorator';
import { RequestDataEntity } from '../../../core/dto/request.data.entity';
import { GamePairViewModel } from '../dto/game-pair.view.model';
import { AnswerInputDto } from '../dto/answer-input.dto';
import { GameStatuses } from '../dto/game-statuses.enum';
import { PairEntity } from '../entities/pair.entity';
import { PlayerProgressEntity } from '../entities/player-progress.entity';
import { PlayerAnswerEntity } from '../entities/player-answer.entity';
import { ConnectToGameCommand } from '../application/pair-game/usecases/connect-to-game.use-case';
import { SubmitAnswerCommand } from '../application/pair-game/usecases/submit-answer.use-case';
import { GetCurrentGameQuery } from '../application/pair-game/query/get-current-game.use-case';
import { GetGameByIdQuery } from '../application/pair-game/query/get-game-by-id.use-case';
import { GetMyGamesQuery } from '../application/pair-game/query/get-my-games.use-case';
import { GetMyStatisticQuery } from '../application/pair-game/query/get-my-statistic.use-case';
import { MyGamesQueryParams } from '../dto/my-games-sort-by';
import { UsersTopResponseDto } from '../dto/user-stats.dto';
import { GetUsersTopQuery } from '../application/pair-game/query/get-users-top.use-case';
import { UsersTopQueryParams } from '../dto/top-query-params';
import { Public } from '../../../core/decorators/validation/public.decorator';

interface PagedResult<T> {
  pagesCount: number;
  page: number;
  pageSize: number;
  totalCount: number;
  items: T[];
}

@UseGuards(JwtAuthGuard)
@Controller('pair-game-quiz')
export class PairGameQuizController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}
  @Public()
  @Get('users/top')
  async getUsersTop(
    @Query() query: UsersTopQueryParams,
  ): Promise<UsersTopResponseDto> {
    return this.queryBus.execute(new GetUsersTopQuery(query));
  }
  @Post('pairs/connection')
  @HttpCode(HttpStatus.OK)
  async connectToGame(
    @ExtractUserFromRequest() user: RequestDataEntity,
  ): Promise<GamePairViewModel> {
    const pair: PairEntity = await this.commandBus.execute(
      new ConnectToGameCommand(user.userId),
    );
    return this.mapPairEntityToView(pair, user);
  }

  @Post('pairs/my-current/answers')
  @HttpCode(HttpStatus.OK)
  async submitAnswer(
    @ExtractUserFromRequest() user: RequestDataEntity,
    @Body() answerInput: AnswerInputDto,
  ): Promise<{
    questionId: string | null;
    answerStatus: string;
    addedAt: string;
  }> {
    const answer: PlayerAnswerEntity = await this.commandBus.execute(
      new SubmitAnswerCommand(user.userId, answerInput.answer),
    );
    return {
      questionId: answer.question?.id ?? null,
      answerStatus: answer.answerStatus,
      addedAt: answer.addedAt.toISOString(),
    };
  }

  @Get('pairs/my-current')
  async getCurrentGame(
    @ExtractUserFromRequest() user: RequestDataEntity,
  ): Promise<GamePairViewModel> {
    const pair: PairEntity = await this.queryBus.execute(
      new GetCurrentGameQuery(user.userId),
    );
    if (!pair) throw new NotFoundException('No active game for user');
    return this.mapPairEntityToView(pair, user);
  }
  @Get('pairs/my')
  async getMyGames(
    @ExtractUserFromRequest() user: RequestDataEntity,
    @Query() query: MyGamesQueryParams,
  ): Promise<PagedResult<GamePairViewModel>> {
    return this.queryBus.execute(new GetMyGamesQuery(query, user.userId));
  }
  @Get('pairs/:id')
  async getGameById(
    @Param('id', new ParseUUIDPipe()) id: string,
    @ExtractUserFromRequest() user: RequestDataEntity,
  ): Promise<GamePairViewModel> {
    const pair: PairEntity = await this.queryBus.execute(
      new GetGameByIdQuery(id, user.userId),
    );
    return this.mapPairEntityToView(pair, user);
  }

  @Get('users/my-statistic')
  async getMyStatistic(
    @ExtractUserFromRequest() user: RequestDataEntity,
  ): Promise<{
    sumScore: number;
    avgScores: number;
    gamesCount: number;
    winsCount: number;
    lossesCount: number;
    drawsCount: number;
  }> {
    return await this.queryBus.execute(new GetMyStatisticQuery(user.userId));
  }

  private mapPairEntityToView(
    pair: PairEntity,
    user: RequestDataEntity,
  ): GamePairViewModel {
    const progresses: PlayerProgressEntity[] = pair.progresses ?? [];

    const firstProgress: PlayerProgressEntity | undefined = progresses.find(
      (p) => p.player?.id === pair.firstPlayer?.id,
    );
    const secondProgress: PlayerProgressEntity | undefined = progresses.find(
      (p) => p.player?.id === pair.secondPlayer?.id,
    );
    const firstAnswers =
      firstProgress?.answers
        ?.slice()
        .sort((a, b) => a.addedAt.getTime() - b.addedAt.getTime())
        .map((a) => ({
          questionId: a.question?.id ?? null,
          answerStatus: a.answerStatus,
          addedAt: a.addedAt.toISOString(),
        })) ?? [];

    const secondAnswers =
      secondProgress?.answers
        ?.slice()
        .sort((a, b) => a.addedAt.getTime() - b.addedAt.getTime())
        .map((a) => ({
          questionId: a.question?.id ?? null,
          answerStatus: a.answerStatus,
          addedAt: a.addedAt.toISOString(),
        })) ?? [];
    const questions =
      pair.status === GameStatuses.Active ||
      pair.status === GameStatuses.Finished
        ? (pair.questions ?? [])
            .sort((a, b) => a.orderIndex - b.orderIndex)
            .map((q) => ({
              id: q.question?.id ?? null,
              body: q.question?.body ?? null,
            }))
        : null;

    const result: GamePairViewModel = {
      id: pair.id,
      status: pair.status,
      pairCreatedDate: pair.pairCreatedDate?.toISOString() ?? null,
      startGameDate: pair.startGameDate?.toISOString() ?? null,
      finishGameDate: pair.finishGameDate?.toISOString() ?? null,
      firstPlayerProgress: firstProgress
        ? {
            player: {
              id: pair.firstPlayer?.id ?? user.userId,
              login: pair.firstPlayer?.login ?? user.userLogin,
            },
            score: firstProgress.score ?? 0,
            answers: firstAnswers,
          }
        : null,
      secondPlayerProgress:
        secondProgress && pair.secondPlayer
          ? {
              player: {
                id: pair.secondPlayer?.id ?? null,
                login: pair.secondPlayer?.login ?? null,
              },
              score: secondProgress.score ?? 0,
              answers: secondAnswers,
            }
          : null,
      questions,
    };
    return result;
  }
}
