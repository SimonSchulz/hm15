import { Injectable, NotFoundException } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { PairEntity } from '../entities/pair.entity';
import { PlayerProgressEntity } from '../entities/player-progress.entity';
import { GameStatuses } from '../dto/game-statuses.enum';

@Injectable()
export class PairGameQuizQueryRepository extends Repository<PairEntity> {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(PlayerProgressEntity)
    private readonly progressRepo: Repository<PlayerProgressEntity>,
  ) {
    super(PairEntity, dataSource.createEntityManager());
  }

  async findCurrentUserGame(userId: string): Promise<PairEntity | null> {
    return this.createQueryBuilder('pair')
      .leftJoinAndSelect('pair.firstPlayer', 'firstPlayer')
      .leftJoinAndSelect('pair.secondPlayer', 'secondPlayer')
      .leftJoinAndSelect('pair.progresses', 'progresses')
      .leftJoinAndSelect('progresses.player', 'player')
      .leftJoinAndSelect('progresses.answers', 'answers')
      .leftJoinAndSelect('answers.question', 'answerQuestion')
      .leftJoinAndSelect('pair.questions', 'pairQuestions')
      .leftJoinAndSelect('pairQuestions.question', 'questionEntity')
      .where(
        '(firstPlayer.id = :userId AND pair.status IN (:...firstStatuses)) OR ' +
          '(secondPlayer.id = :userId AND pair.status IN (:...secondStatuses))',
        {
          userId,
          firstStatuses: [
            GameStatuses.PendingSecondPlayer,
            GameStatuses.Active,
          ],
          secondStatuses: [GameStatuses.Active],
        },
      )
      .orderBy('pair.pairCreatedDate', 'DESC')
      .getOne();
  }

  async findGameById(gameId: string): Promise<PairEntity | null> {
    return this.createQueryBuilder('pair')
      .leftJoinAndSelect('pair.firstPlayer', 'firstPlayer')
      .leftJoinAndSelect('pair.secondPlayer', 'secondPlayer')
      .leftJoinAndSelect('pair.progresses', 'progresses')
      .leftJoinAndSelect('progresses.player', 'player')
      .leftJoinAndSelect('progresses.answers', 'answers')
      .leftJoinAndSelect('answers.question', 'answerQuestion')
      .leftJoinAndSelect('pair.questions', 'pairQuestions')
      .leftJoinAndSelect('pairQuestions.question', 'questionEntity')
      .where('pair.id = :gameId', { gameId })
      .getOne();
  }

  async findProgressById(progressId: string): Promise<PlayerProgressEntity> {
    const progress = await this.progressRepo.findOne({
      where: { id: progressId },
      relations: ['answers', 'answers.question', 'player'],
    });
    if (!progress) throw new NotFoundException('Progress not found');
    return progress;
  }
}
