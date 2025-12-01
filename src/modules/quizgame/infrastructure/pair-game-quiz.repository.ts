import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull, In } from 'typeorm';
import { PairEntity } from '../entities/pair.entity';
import { PlayerProgressEntity } from '../entities/player-progress.entity';
import { PlayerAnswerEntity } from '../entities/player-answer.entity';
import { PairQuestionEntity } from '../entities/pair-question.entity';
import { QuizQuestionEntity } from '../entities/quiz-question.entity';
import { UserEntity } from '../../users/infrastructure/entities/user.entity';
import { GameStatuses } from '../dto/game-statuses.enum';

@Injectable()
export class PairGameQuizRepository {
  constructor(
    @InjectRepository(PairEntity)
    private readonly pairRepo: Repository<PairEntity>,

    @InjectRepository(PlayerProgressEntity)
    private readonly progressRepo: Repository<PlayerProgressEntity>,

    @InjectRepository(PlayerAnswerEntity)
    private readonly answerRepo: Repository<PlayerAnswerEntity>,

    @InjectRepository(PairQuestionEntity)
    private readonly pairQuestionRepo: Repository<PairQuestionEntity>,

    @InjectRepository(QuizQuestionEntity)
    private readonly questionRepo: Repository<QuizQuestionEntity>,

    @InjectRepository(UserEntity)
    private readonly userRepo: Repository<UserEntity>,
  ) {}

  async findActiveOrPendingGameByUser(
    userId: string,
  ): Promise<PairEntity | null> {
    return this.pairRepo.findOne({
      where: [
        {
          firstPlayer: { id: userId },
          status: In([GameStatuses.Active, GameStatuses.PendingSecondPlayer]),
        },
        { secondPlayer: { id: userId }, status: GameStatuses.Active },
      ],
      relations: [
        'firstPlayer',
        'secondPlayer',
        'progresses',
        'progresses.player',
        'progresses.answers',
        'progresses.answers.question',
        'questions',
        'questions.question',
      ],
    });
  }

  async findPendingByFirstPlayer(userId: string): Promise<PairEntity | null> {
    return this.pairRepo.findOne({
      where: {
        firstPlayer: { id: userId },
        status: GameStatuses.PendingSecondPlayer,
      },
      relations: [
        'firstPlayer',
        'progresses',
        'progresses.player',
        'progresses.answers',
        'progresses.answers.question',
        'questions',
        'questions.question',
      ],
    });
  }

  async createOrJoinPair(userId: string): Promise<PairEntity> {
    const user = await this.userRepo.findOneBy({ id: userId });
    if (!user) throw new NotFoundException('User not found');

    const existingGame = await this.findActiveOrPendingGameByUser(userId);
    if (existingGame)
      throw new ForbiddenException('User already in active game');

    // Проверка pending своей игры
    const pendingOwn = await this.findPendingByFirstPlayer(userId);
    if (pendingOwn) return pendingOwn;

    // Подключение к чужой pending игре
    const pendingOther = await this.pairRepo.findOne({
      where: {
        status: GameStatuses.PendingSecondPlayer,
        secondPlayer: IsNull(),
      },
      relations: [
        'firstPlayer',
        'progresses',
        'questions',
        'questions.question',
      ],
    });

    if (!pendingOther) {
      // Создаем новую игру
      const pair = this.pairRepo.create({
        firstPlayer: user,
        status: GameStatuses.PendingSecondPlayer,
        pairCreatedDate: new Date(),
        progresses: [],
        questions: [],
      });
      const savedPair = await this.pairRepo.save(pair);

      const progress = this.progressRepo.create({
        pair: savedPair,
        player: user,
        score: 0,
        answers: [],
      });
      await this.progressRepo.save(progress);

      // Генерация 5 вопросов
      const questions = await this.questionRepo
        .createQueryBuilder('q')
        .where('q.published = true')
        .orderBy('RANDOM()')
        .limit(5)
        .getMany();

      const pairQuestions = questions.map((q, idx) =>
        this.pairQuestionRepo.create({
          pair: savedPair,
          question: q,
          orderIndex: idx,
        }),
      );
      await this.pairQuestionRepo.save(pairQuestions);

      return this.pairRepo.findOneOrFail({
        where: { id: savedPair.id },
        relations: [
          'firstPlayer',
          'secondPlayer',
          'progresses',
          'progresses.player',
          'progresses.answers',
          'progresses.answers.question',
          'questions',
          'questions.question',
        ],
      });
    }

    // Подключение второго игрока
    pendingOther.secondPlayer = user;
    pendingOther.status = GameStatuses.Active;
    pendingOther.startGameDate = new Date();

    const progress = this.progressRepo.create({
      pair: pendingOther,
      player: user,
      score: 0,
      answers: [],
    });
    await this.progressRepo.save(progress);
    pendingOther.progresses = pendingOther.progresses ?? [];
    pendingOther.progresses.push(progress);

    const savedPending = await this.pairRepo.save(pendingOther);

    return this.pairRepo.findOneOrFail({
      where: { id: savedPending.id },
      relations: [
        'firstPlayer',
        'secondPlayer',
        'progresses',
        'progresses.player',
        'progresses.answers',
        'progresses.answers.question',
        'questions',
        'questions.question',
      ],
    });
  }

  async savePlayerProgress(progress: PlayerProgressEntity) {
    return this.progressRepo.save(progress);
  }

  async savePlayerAnswer(answer: PlayerAnswerEntity) {
    return this.answerRepo.save(answer);
  }

  async updatePair(pair: PairEntity) {
    return this.pairRepo.save(pair);
  }

  async findProgressByIdWithAnswers(
    progressId: string,
  ): Promise<PlayerProgressEntity> {
    const result = await this.progressRepo.findOne({
      where: { id: progressId },
      relations: ['answers', 'answers.question', 'player'],
    });
    if (!result)
      throw new NotFoundException('No progress found with id ' + progressId);
    return result;
  }
  async findProgressByPlayerAndGame(
    userId: string,
    gameId: string,
  ): Promise<PlayerProgressEntity | null> {
    return this.progressRepo.findOne({
      where: {
        pair: { id: gameId },
        player: { id: userId },
      },
      relations: ['player', 'answers', 'answers.question'],
    });
  }
}
