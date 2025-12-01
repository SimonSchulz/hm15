import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { QuestionDTO } from '../dto/question.input-dto';
import { PublishQuestionDTO } from '../dto/published.input-dto';
import { CreateQuizQuestionUseCase } from '../application/questions/usecases/create-quiz-question.use-case';
import { UpdateQuizQuestionUseCase } from '../application/questions/usecases/update-quiz-question.use-case';
import { PublishQuizQuestionUseCase } from '../application/questions/usecases/publish-quiz-question.use-case';
import { DeleteQuizQuestionUseCase } from '../application/questions/usecases/delete-quiz-question.use-case';
import { GetAllQuizQuestionsUseCase } from '../application/questions/query/get-all-quiz-questions.use-case';
import { QuizQuestionsQueryParams } from '../dto/questions-query-params';
import { BasicAuthGuard } from '../../auth/guards/basic/basic-auth.guard';
@UseGuards(BasicAuthGuard)
@Controller('sa/quiz/questions')
export class QuizSaController {
  constructor(
    private readonly createUC: CreateQuizQuestionUseCase,
    private readonly updateUC: UpdateQuizQuestionUseCase,
    private readonly publishUC: PublishQuizQuestionUseCase,
    private readonly deleteUC: DeleteQuizQuestionUseCase,
    private readonly getAllUC: GetAllQuizQuestionsUseCase,
  ) {}

  @Post()
  create(@Body() dto: QuestionDTO) {
    return this.createUC.execute(dto);
  }

  @Get()
  getAll(@Query() query: QuizQuestionsQueryParams) {
    return this.getAllUC.execute(query);
  }
  @HttpCode(HttpStatus.NO_CONTENT)
  @Put(':id')
  update(@Param('id') id: string, @Body() dto: QuestionDTO) {
    return this.updateUC.execute(id, dto);
  }
  @HttpCode(HttpStatus.NO_CONTENT)
  @Put(':id/publish')
  publish(@Param('id') id: string, @Body() dto: PublishQuestionDTO) {
    return this.publishUC.execute(id, dto.published);
  }
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':id')
  delete(@Param('id') id: string) {
    return this.deleteUC.execute(id);
  }
}
