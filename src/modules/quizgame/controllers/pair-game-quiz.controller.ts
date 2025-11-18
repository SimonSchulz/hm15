import {
  Controller,
  Get,
  Param,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  UseGuards,
  NotFoundException,
} from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { PairEntity } from '../entities/pair.entity';
import { GameStatuses } from '../dto/game-statuses.enum';
import { JwtAuthGuard } from '../../auth/guards/bearer/jwt-auth.guard';
import { ExtractUserFromRequest } from '../../../core/decorators/transform/extract-user-from-request.decorator';
import { RequestDataEntity } from '../../../core/dto/request.data.entity';
import { ConnectToGameCommand } from '../application/pair-game/usecases/connect-to-game.use-case';
import { SubmitAnswerCommand } from '../application/pair-game/usecases/submit-answer.use-case';
import { GetCurrentGameQuery } from '../application/pair-game/query/get-current-game.use-case';
import { GetGameByIdQuery } from '../application/pair-game/query/get-game-by-id.use-case';
import { GamePairViewModel } from '../dto/game-pair.view.model';
import { AnswerInputDto } from '../dto/answer-input.dto';
import { PlayerAnswerEntity } from '../entities/player-answer.entity';
@UseGuards(JwtAuthGuard)
@Controller('pair-game-quiz/pairs')
export class PairGameQuizController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post('connection')
  @HttpCode(HttpStatus.OK)
  async connectToGame(
    @ExtractUserFromRequest() user: RequestDataEntity,
  ): Promise<GamePairViewModel> {
    const pair: PairEntity = await this.commandBus.execute(
      new ConnectToGameCommand(user),
    );
    return this.mapPairEntityToView(pair, user.userId);
  }

  @Post('my-current/answers')
  @HttpCode(HttpStatus.OK)
  async submitAnswer(
    @ExtractUserFromRequest() user: RequestDataEntity,
    @Body() answerInput: AnswerInputDto,
  ) {
    const answer: PlayerAnswerEntity = await this.commandBus.execute(
      new SubmitAnswerCommand(user.userId, answerInput.answer),
    );
    return {
      questionId: answer.question.id,
      answerStatus: answer.answerStatus,
      addedAt: answer.addedAt.toISOString(),
    };
  }

  @Get('my-current')
  async getCurrentGame(
    @ExtractUserFromRequest() user: RequestDataEntity,
  ): Promise<GamePairViewModel | null> {
    const pair: PairEntity | null = await this.queryBus.execute(
      new GetCurrentGameQuery(user.userId),
    );
    if (!pair) return null;
    return this.mapPairEntityToView(pair, user.userId);
  }

  @Get(':id')
  async getGameById(
    @Param('id') id: string,
    @ExtractUserFromRequest() user: RequestDataEntity,
  ): Promise<GamePairViewModel> {
    const pair: PairEntity | null = await this.queryBus.execute(
      new GetGameByIdQuery(id, user.userId),
    );
    if (!pair) throw new NotFoundException('Game not found');
    return this.mapPairEntityToView(pair, user.userId);
  }

  private mapPairEntityToView(
    pair: PairEntity,
    currentUserId: string,
  ): GamePairViewModel {
    const firstProgress = pair.progresses.find(
      (p) => p.player.id === pair.firstPlayer.id,
    );
    const secondProgress = pair.secondPlayer
      ? pair.progresses.find((p) => p.player.id === pair.secondPlayer!.id)
      : null;

    return {
      id: pair.id,
      status: pair.status,
      pairCreatedDate: pair.pairCreatedDate.toISOString(),
      startGameDate: pair.startGameDate?.toISOString() ?? null,
      finishGameDate: pair.finishGameDate?.toISOString() ?? null,
      firstPlayerProgress: firstProgress
        ? {
            player: {
              id: firstProgress.player.id,
              login: firstProgress.player.login,
            },
            score: firstProgress.score,
            answers: firstProgress.answers.map((a) => ({
              questionId: a.question.id,
              answerStatus: a.answerStatus,
              addedAt: a.addedAt.toISOString(),
            })),
          }
        : null,
      secondPlayerProgress: secondProgress
        ? {
            player: {
              id: secondProgress.player.id,
              login: secondProgress.player.login,
            },
            score: secondProgress.score,
            answers: secondProgress.answers.map((a) => ({
              questionId: a.question.id,
              answerStatus: a.answerStatus,
              addedAt: a.addedAt.toISOString(),
            })),
          }
        : null,
      questions:
        pair.status === GameStatuses.Active ||
        pair.status === GameStatuses.Finished
          ? pair.questions.map((pq) => ({
              id: pq.question.id,
              body: pq.question.body,
            }))
          : null,
    };
  }
}
