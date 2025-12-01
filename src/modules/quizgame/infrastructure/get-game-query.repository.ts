import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { PairEntity } from '../entities/pair.entity';
import { PlayerProgressEntity } from '../entities/player-progress.entity';
import { PlayerAnswerEntity } from '../entities/player-answer.entity';
import { MyGamesQueryParams } from '../dto/my-games-sort-by';
import { In } from 'typeorm';
@Injectable()
export class GetGameQueryRepository extends Repository<PairEntity> {
  constructor(private readonly dataSource: DataSource) {
    super(PairEntity, dataSource.createEntityManager());
  }

  private async loadAnswersForProgresses(progresses: PlayerProgressEntity[]) {
    if (!progresses.length) return;

    const progressIds = progresses.map((p) => p.id);

    const answers = await this.dataSource
      .getRepository(PlayerAnswerEntity)
      .find({
        where: { progress: { id: In(progressIds) } },
        relations: ['question', 'progress'],
      });

    const answersMap = answers.reduce(
      (acc, ans) => {
        if (!acc[ans.progress.id]) acc[ans.progress.id] = [];
        acc[ans.progress.id].push(ans);
        return acc;
      },
      {} as Record<string, PlayerAnswerEntity[]>,
    );

    progresses.forEach((p) => {
      p.answers = answersMap[p.id] || [];
    });
  }
  async getUserGames(
    userId: string,
    query: MyGamesQueryParams,
  ): Promise<{
    pagesCount: number;
    page: number;
    pageSize: number;
    totalCount: number;
    items: any[];
  }> {
    const [pairs, totalCount] = await this.findAndCount({
      where: [
        { firstPlayer: { id: userId } },
        { secondPlayer: { id: userId } },
      ],
      order: {
        [query.sortBy]: query.sortDirection.toUpperCase() as 'ASC' | 'DESC',
        pairCreatedDate: 'DESC',
      },
      skip: query.calculateSkip(),
      take: query.pageSize,
      relations: [
        'progresses',
        'progresses.player',
        'firstPlayer',
        'secondPlayer',
        'questions',
        'questions.question',
      ],
    });

    // Загружаем ответы отдельно
    await this.loadAnswersForProgresses(pairs.flatMap((p) => p.progresses));

    const mapProgress = (progress: PlayerProgressEntity) => {
      const answers = (progress.answers || [])
        .filter((a) => !!a.question)
        .map((a) => ({
          questionId: a.question.id,
          answerStatus: a.answerStatus,
          addedAt: a.addedAt.toISOString(),
        }))
        .sort(
          (a, b) =>
            new Date(a.addedAt).getTime() - new Date(b.addedAt).getTime(),
        );

      return {
        player: {
          id: progress.player?.id,
          login: progress.player?.login,
        },
        score: progress.score,
        answers,
      };
    };

    const items = pairs.map((pair) => {
      const firstProgress = pair.progresses.find(
        (p) => p.player.id === pair.firstPlayer.id,
      );

      const secondProgress = pair.secondPlayer
        ? pair.progresses.find((p) => p.player.id === pair.secondPlayer?.id)
        : null;

      const sortedQuestions = (pair.questions || [])
        .sort((a, b) => a.orderIndex - b.orderIndex)
        .map((pq) => ({
          id: pq.question?.id ?? null,
          body: pq.question?.body ?? null,
        }));

      return {
        id: pair.id,
        status: pair.status,
        pairCreatedDate: pair.pairCreatedDate,
        startGameDate: pair.startGameDate,
        finishGameDate: pair.finishGameDate,
        firstPlayerProgress: firstProgress ? mapProgress(firstProgress) : null,
        secondPlayerProgress: secondProgress
          ? mapProgress(secondProgress)
          : null,
        questions: sortedQuestions,
      };
    });

    const pagesCount =
      totalCount === 0 ? 0 : Math.ceil(totalCount / query.pageSize);

    return {
      pagesCount,
      page: query.pageNumber,
      pageSize: query.pageSize,
      totalCount,
      items,
    };
  }
}
