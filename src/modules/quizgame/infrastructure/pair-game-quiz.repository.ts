import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PairEntity } from '../entities/pair.entity';
import { PairQuestionEntity } from '../entities/pair-question.entity';
import { PlayerProgressEntity } from '../entities/player-progress.entity';
import { PlayerAnswerEntity } from '../entities/player-answer.entity';
import { QuizQuestionEntity } from '../entities/quiz-question.entity';
import { UserEntity } from '../../users/infrastructure/entities/user.entity';
import { GameStatuses } from '../dto/game-statuses.enum';

@Injectable()
export class PairGameQuizRepository {
  constructor(
    @InjectRepository(PairEntity)
    private pairRepo: Repository<PairEntity>,
    @InjectRepository(PairQuestionEntity)
    private pairQuestionRepo: Repository<PairQuestionEntity>,
    @InjectRepository(PlayerProgressEntity)
    private playerProgressRepo: Repository<PlayerProgressEntity>,
    @InjectRepository(PlayerAnswerEntity)
    private playerAnswerRepo: Repository<PlayerAnswerEntity>,
    @InjectRepository(QuizQuestionEntity)
    private quizQuestionRepo: Repository<QuizQuestionEntity>,
    @InjectRepository(UserEntity)
    private userRepo: Repository<UserEntity>,
  ) {}

  async savePair(pair: PairEntity): Promise<PairEntity> {
    return this.pairRepo.save(pair);
  }

  async savePairQuestions(questions: PairQuestionEntity[]): Promise<void> {
    await this.pairQuestionRepo.save(questions);
  }

  async savePlayerProgress(
    progress: PlayerProgressEntity,
  ): Promise<PlayerProgressEntity> {
    return this.playerProgressRepo.save(progress);
  }

  async savePlayerAnswer(
    answer: PlayerAnswerEntity,
  ): Promise<PlayerAnswerEntity> {
    return this.playerAnswerRepo.save(answer);
  }

  async updatePair(pair: PairEntity): Promise<void> {
    await this.pairRepo.update(pair.id, pair);
  }

  async connectToExistingGame(
    pairId: string,
    userId: string,
  ): Promise<PairEntity> {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    const pair: PairEntity | null = await this.pairRepo.findOne({
      where: { id: pairId },
      relations: ['firstPlayer', 'secondPlayer'],
    });

    if (!pair) {
      throw new NotFoundException('Pair not found');
    }
    pair.secondPlayer = user;
    pair.status = GameStatuses.Active;
    pair.startGameDate = new Date();

    const randomQuestions: QuizQuestionEntity[] = await this.quizQuestionRepo
      .createQueryBuilder('question')
      .where('question.published = :published', { published: true })
      .orderBy('RANDOM()')
      .limit(5)
      .getMany();

    const pairQuestions: PairQuestionEntity[] = randomQuestions.map(
      (question, index) => {
        const pairQuestion = new PairQuestionEntity();
        pairQuestion.pair = pair;
        pairQuestion.question = question;
        pairQuestion.orderIndex = index;
        return pairQuestion;
      },
    );

    const secondPlayerProgress = new PlayerProgressEntity();
    secondPlayerProgress.pair = pair;
    secondPlayerProgress.player = user;
    secondPlayerProgress.score = 0;

    await this.pairQuestionRepo.save(pairQuestions);
    await this.playerProgressRepo.save(secondPlayerProgress);
    await this.pairRepo.save(pair);

    return pair;
  }

  async createNewGame(userId: string): Promise<PairEntity> {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    const newPair = new PairEntity();
    newPair.firstPlayer = user;
    newPair.status = GameStatuses.PendingSecondPlayer;

    const firstPlayerProgress = new PlayerProgressEntity();
    firstPlayerProgress.pair = newPair;
    firstPlayerProgress.player = user;
    firstPlayerProgress.score = 0;

    const savedPair: PairEntity = await this.pairRepo.save(newPair);
    await this.playerProgressRepo.save(firstPlayerProgress);

    return savedPair;
  }
}
