import { Injectable } from '@nestjs/common';
import { QuizRepository } from '../../../infrastructure/quiz.repository';

@Injectable()
export class DeleteQuizQuestionUseCase {
  constructor(private readonly repo: QuizRepository) {}

  execute(id: string) {
    return this.repo.delete(id);
  }
}
