import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { UserGameStatisticsEntity } from '../entities/user-game-statistics.entity';
import { UsersTopResponseDto } from '../dto/user-stats.dto';
import { UsersTopQueryParams } from '../dto/top-query-params';

@Injectable()
export class PairGameQuizStatsRepository {
  constructor(
    @InjectRepository(UserGameStatisticsEntity)
    private readonly repo: Repository<UserGameStatisticsEntity>,
    private readonly dataSource: DataSource,
  ) {}

  async updateStatsAfterGameFinished(
    userId: string,
    userScore: number,
    opponentScore: number,
  ): Promise<void> {
    let stats = await this.repo.findOne({ where: { userId } });
    if (!stats) {
      stats = this.repo.create({
        userId,
        gamesCount: 0,
        sumScore: 0,
        winsCount: 0,
        lossesCount: 0,
        drawsCount: 0,
      });
    }

    stats.gamesCount = (stats.gamesCount ?? 0) + 1;
    stats.sumScore = (stats.sumScore ?? 0) + (userScore ?? 0);

    if (userScore > opponentScore) stats.winsCount = (stats.winsCount ?? 0) + 1;
    else if (userScore < opponentScore)
      stats.lossesCount = (stats.lossesCount ?? 0) + 1;
    else stats.drawsCount = (stats.drawsCount ?? 0) + 1;

    await this.repo.save(stats);
  }

  async getUserStatistics(userId: string): Promise<{
    sumScore: number;
    avgScores: number;
    gamesCount: number;
    winsCount: number;
    lossesCount: number;
    drawsCount: number;
  }> {
    const stats = await this.repo.findOne({ where: { userId } });

    if (!stats || (stats.gamesCount ?? 0) === 0) {
      return {
        sumScore: 0,
        avgScores: 0,
        gamesCount: 0,
        winsCount: 0,
        lossesCount: 0,
        drawsCount: 0,
      };
    }

    const { sumScore, gamesCount, winsCount, lossesCount, drawsCount } = stats;
    const avgRaw = sumScore / gamesCount;
    const avgScores = Number(avgRaw.toFixed(2));

    return {
      sumScore,
      avgScores,
      gamesCount,
      winsCount,
      lossesCount,
      drawsCount,
    };
  }

  async getUsersTop(query: UsersTopQueryParams): Promise<UsersTopResponseDto> {
    const skip = query.calculateSkip();
    const {
      pageNumber,
      pageSize,
      sort = ['avgScores desc', 'sumScore desc'],
    } = query;

    // Строим ORDER BY из массива сортировки
    const orderByParts: string[] = [];

    sort.forEach((sortItem) => {
      const [field, direction = 'desc'] = sortItem.split(' ');
      const orderDirection = direction.toUpperCase();

      switch (field) {
        case 'avgScores':
          // Используем дробное деление для точного расчета
          orderByParts.push(
            `(stats.sum_score * 1.0 / stats.games_count) ${orderDirection}`,
          );
          break;
        case 'sumScore':
          orderByParts.push(`stats.sum_score ${orderDirection}`);
          break;
        case 'gamesCount':
          orderByParts.push(`stats.games_count ${orderDirection}`);
          break;
        case 'winsCount':
          orderByParts.push(`stats.wins_count ${orderDirection}`);
          break;
        case 'lossesCount':
          orderByParts.push(`stats.losses_count ${orderDirection}`);
          break;
        case 'drawsCount':
          orderByParts.push(`stats.draws_count ${orderDirection}`);
          break;
      }
    });

    // Для стабильности добавляем сортировку по логину
    orderByParts.push('u.login ASC');

    const orderByClause = orderByParts.join(', ');

    const sqlQuery = `
      SELECT
        u.id as user_id,
        u.login as user_login,
        stats.games_count,
        stats.sum_score,
        stats.wins_count,
        stats.losses_count,
        stats.draws_count,
        (stats.sum_score * 1.0 / stats.games_count) as calculated_avg
      FROM user_game_statistics stats
             INNER JOIN users u ON u.id = stats.user_id
      WHERE stats.games_count > 0
      ORDER BY ${orderByClause}
        LIMIT ${pageSize} OFFSET ${skip}
    `;

    const countQuery = `
      SELECT COUNT(*) as total_count
      FROM user_game_statistics stats
      WHERE stats.games_count > 0
    `;

    console.log('SQL Query:', sqlQuery); // Для отладки

    // Выполняем запросы
    const [users, countResult] = await Promise.all([
      this.dataSource.query(sqlQuery),
      this.dataSource.query(countQuery),
    ]);

    const totalCount = parseInt(countResult[0]?.total_count || '0');

    // Преобразуем результаты
    const items = users.map((user: any) => {
      const gamesCount = parseInt(user.games_count) || 0;
      const sumScore = parseInt(user.sum_score) || 0;
      const winsCount = parseInt(user.wins_count) || 0;
      const lossesCount = parseInt(user.losses_count) || 0;
      const drawsCount = parseInt(user.draws_count) || 0;

      // Используем вычисленное значение из БД для точности
      const avgScores =
        gamesCount > 0 ? Number(parseFloat(user.calculated_avg).toFixed(2)) : 0;

      return {
        sumScore,
        avgScores,
        gamesCount,
        winsCount,
        lossesCount,
        drawsCount,
        player: {
          id: user.user_id,
          login: user.user_login,
        },
      };
    });

    return {
      pagesCount: Math.ceil(totalCount / pageSize),
      page: pageNumber,
      pageSize,
      totalCount,
      items,
    };
  }
}
