import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { QuizQuestionEntity } from './entities/quiz-question.entity';
import { QuizSaController } from './controllers/quiz-sa.controller';
import { QuizRepository } from './infrastructure/quiz.repository';
import { CqrsModule } from '@nestjs/cqrs';
import { CreateQuizQuestionUseCase } from './application/questions/usecases/create-quiz-question.use-case';
import { UpdateQuizQuestionUseCase } from './application/questions/usecases/update-quiz-question.use-case';
import { DeleteQuizQuestionUseCase } from './application/questions/usecases/delete-quiz-question.use-case';
import { GetAllQuizQuestionsUseCase } from './application/questions/query/get-all-quiz-questions.use-case';
import { PublishQuizQuestionUseCase } from './application/questions/usecases/publish-quiz-question.use-case';
import { GetQuizQuestionByIdUseCase } from './application/questions/query/get-quiz-question-by-id.use-case';
import { PairGameQuizController } from './controllers/pair-game-quiz.controller';
import { GetCurrentGameUseCase } from './application/pair-game/query/get-current-game.use-case';
import { GetGameByIdUseCase } from './application/pair-game/query/get-game-by-id.use-case';
import { ConnectToGameUseCase } from './application/pair-game/usecases/connect-to-game.use-case';
import { SubmitAnswerUseCase } from './application/pair-game/usecases/submit-answer.use-case';
import { UsersModule } from '../users/users.module';
import { PairEntity } from './entities/pair.entity';
import { PairQuestionEntity } from './entities/pair-question.entity';
import { PlayerAnswerEntity } from './entities/player-answer.entity';
import { PlayerProgressEntity } from './entities/player-progress.entity';
import { PairGameQuizQueryRepository } from './infrastructure/pair-game-quiz-query.repository';
import { PairGameQuizRepository } from './infrastructure/pair-game-quiz.repository';
import { UserEntity } from '../users/infrastructure/entities/user.entity';
@Module({
  imports: [
    CqrsModule,
    UsersModule,
    TypeOrmModule.forFeature([
      QuizQuestionEntity,
      PairEntity,
      PairQuestionEntity,
      PlayerAnswerEntity,
      PlayerProgressEntity,
      UserEntity,
    ]),
  ],

  controllers: [QuizSaController, PairGameQuizController],

  providers: [
    QuizRepository,
    CreateQuizQuestionUseCase,
    UpdateQuizQuestionUseCase,
    PublishQuizQuestionUseCase,
    DeleteQuizQuestionUseCase,
    GetAllQuizQuestionsUseCase,
    GetQuizQuestionByIdUseCase,
    GetCurrentGameUseCase,
    GetGameByIdUseCase,
    ConnectToGameUseCase,
    SubmitAnswerUseCase,
    PairGameQuizQueryRepository,
    PairGameQuizRepository,
  ],
})
export class QuizModule {}
