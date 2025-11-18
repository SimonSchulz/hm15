import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PairEntity } from '../entities/pair.entity';
import { PlayerProgressEntity } from '../entities/player-progress.entity';
import { PlayerAnswerEntity } from '../entities/player-answer.entity';
import { GameStatuses } from '../dto/game-statuses.enum';

@Injectable()
export class PairGameQuizQueryRepository {
  constructor(
    @InjectRepository(PairEntity)
    private pairRepo: Repository<PairEntity>,
    @InjectRepository(PlayerProgressEntity)
    private playerProgressRepo: Repository<PlayerProgressEntity>,
    @InjectRepository(PlayerAnswerEntity)
    private playerAnswerRepo: Repository<PlayerAnswerEntity>,
  ) {}

  async findCurrentUserGame(userId: string): Promise<PairEntity | null> {
    return this.pairRepo
      .createQueryBuilder('pair')
      .leftJoinAndSelect('pair.firstPlayer', 'firstPlayer')
      .leftJoinAndSelect('pair.secondPlayer', 'secondPlayer')
      .leftJoinAndSelect('pair.questions', 'questions')
      .leftJoinAndSelect('questions.question', 'question')
      .leftJoinAndSelect('pair.progresses', 'progresses')
      .leftJoinAndSelect('progresses.player', 'player')
      .leftJoinAndSelect('progresses.answers', 'answers')
      .where('pair.status IN (:...statuses)', {
        statuses: [GameStatuses.PendingSecondPlayer, GameStatuses.Active],
      })
      .andWhere(
        '(pair.firstPlayer.id = :userId OR pair.secondPlayer.id = :userId)',
      )
      .setParameter('userId', userId)
      .getOne();
  }

  async findGameById(gameId: string): Promise<PairEntity | null> {
    return this.pairRepo
      .createQueryBuilder('pair')
      .leftJoinAndSelect('pair.firstPlayer', 'firstPlayer')
      .leftJoinAndSelect('pair.secondPlayer', 'secondPlayer')
      .leftJoinAndSelect('pair.questions', 'questions')
      .leftJoinAndSelect('questions.question', 'question')
      .leftJoinAndSelect('pair.progresses', 'progresses')
      .leftJoinAndSelect('progresses.player', 'player')
      .leftJoinAndSelect('progresses.answers', 'answers')
      .where('pair.id = :gameId')
      .setParameter('gameId', gameId)
      .getOne();
  }

  async findPendingPair(): Promise<PairEntity | null> {
    return this.pairRepo
      .createQueryBuilder('pair')
      .where('pair.status = :status')
      .setParameter('status', GameStatuses.PendingSecondPlayer)
      .getOne();
  }

  async getUserAnswersCount(pairId: string, userId: string): Promise<number> {
    return this.playerAnswerRepo
      .createQueryBuilder('answer')
      .innerJoin('answer.progress', 'progress')
      .innerJoin('progress.pair', 'pair')
      .where('pair.id = :pairId')
      .andWhere('progress.playerId = :userId')
      .setParameters({ pairId, userId })
      .getCount();
  }
}
