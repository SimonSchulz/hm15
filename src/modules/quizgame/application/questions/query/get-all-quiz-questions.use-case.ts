import { Injectable } from '@nestjs/common';
import { QuizRepository } from '../../../infrastructure/quiz.repository';
import { QuizQuestionsQueryParams } from '../../../dto/questions-query-params';

@Injectable()
export class GetAllQuizQuestionsUseCase {
  constructor(private readonly repo: QuizRepository) {}

  execute(query: QuizQuestionsQueryParams) {
    return this.repo.findAll(query);
  }
}
