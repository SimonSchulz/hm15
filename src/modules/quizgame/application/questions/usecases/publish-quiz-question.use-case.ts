import { Injectable } from '@nestjs/common';
import { QuizRepository } from '../../../infrastructure/quiz.repository';

@Injectable()
export class PublishQuizQuestionUseCase {
  constructor(private readonly repo: QuizRepository) {}

  execute(id: string, published: boolean) {
    return this.repo.publish(id, published);
  }
}
