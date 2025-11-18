import { Injectable } from '@nestjs/common';
import { QuizRepository } from '../../../infrastructure/quiz.repository';

@Injectable()
export class GetQuizQuestionByIdUseCase {
  constructor(private readonly repo: QuizRepository) {}

  execute(id: string) {
    return this.repo.findById(id);
  }
}
