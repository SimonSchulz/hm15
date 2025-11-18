import { Injectable } from '@nestjs/common';
import { QuizRepository } from '../../../infrastructure/quiz.repository';

@Injectable()
export class UpdateQuizQuestionUseCase {
  constructor(private readonly repo: QuizRepository) {}

  execute(id: string, dto: any) {
    return this.repo.update(id, dto);
  }
}
