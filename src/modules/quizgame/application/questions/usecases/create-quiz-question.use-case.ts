import { Injectable } from '@nestjs/common';
import { QuizRepository } from '../../../infrastructure/quiz.repository';

@Injectable()
export class CreateQuizQuestionUseCase {
  constructor(private readonly repo: QuizRepository) {}

  execute(dto: { body: string; correctAnswers: string[] }) {
    return this.repo.create(dto);
  }
}
