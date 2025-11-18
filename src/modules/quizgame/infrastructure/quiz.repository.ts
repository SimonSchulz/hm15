import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { QuizQuestionEntity } from '../entities/quiz-question.entity';
import { PaginatedViewDto } from '../../../core/dto/base.paginated.view-dto';
import { QuestionDTO } from '../dto/question.input-dto';
import {
  PublishedStatus,
  QuizQuestionsQueryParams,
} from '../dto/questions-query-params';
import { QuizQuestionViewDto } from '../dto/questions.view-dto';
@Injectable()
export class QuizRepository {
  private readonly repo: Repository<QuizQuestionEntity>;
  constructor(private readonly dataSource: DataSource) {
    this.repo = this.dataSource.getRepository(QuizQuestionEntity);
  }

  async create(data: QuestionDTO) {
    const entity = this.repo.create({
      body: data.body,
      correctAnswers: data.correctAnswers,
    });

    return this.repo.save(entity);
  }

  async update(id: string, data: QuestionDTO) {
    await this.repo.update(id, data);
    return this.repo.findOne({ where: { id } });
  }

  async publish(id: string, published: boolean): Promise<boolean> {
    const result = await this.repo.update(id, { published: published });
    return !!result.affected;
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.repo.delete(id);
    return !!result.affected;
  }

  async findAll(
    query: QuizQuestionsQueryParams,
  ): Promise<PaginatedViewDto<QuizQuestionViewDto[]>> {
    const qb = this.dataSource
      .getRepository(QuizQuestionEntity)
      .createQueryBuilder('q');

    if (query.bodySearchTerm) {
      qb.where('q.body ILIKE :search', { search: `%${query.bodySearchTerm}%` });
    }

    if (query.publishedStatus !== PublishedStatus.All) {
      const isPublished = query.publishedStatus === PublishedStatus.Published;
      qb.andWhere('q.published = :isPublished', { isPublished });
    }

    const direction =
      query.sortDirection?.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
    qb.orderBy(`q.${query.sortBy}`, direction);

    qb.skip(query.calculateSkip()).take(query.pageSize);

    const [questions, totalCount] = await qb.getManyAndCount();

    const items = questions.map((q) => QuizQuestionViewDto.mapToView(q));

    return PaginatedViewDto.mapToView({
      items,
      totalCount,
      page: query.pageNumber,
      size: query.pageSize,
    });
  }
  async findById(id: string) {
    return this.repo.findOne({ where: { id } });
  }
}
