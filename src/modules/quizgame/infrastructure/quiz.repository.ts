import { Injectable, NotFoundException } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { PaginatedViewDto } from '../../../core/dto/base.paginated.view-dto';
import { QuestionDTO } from '../dto/question.input-dto';
import {
  PublishedStatus,
  QuizQuestionsQueryParams,
} from '../dto/questions-query-params';
import { QuizQuestionViewDto } from '../dto/questions.view-dto';
import { QuizQuestionEntity } from '../entities/quiz-question.entity';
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
    const entity = await this.repo.findOne({ where: { id } });
    if (!entity) throw new NotFoundException(`Entity with id ${id} not found`);

    entity.body = data.body;
    entity.correctAnswers = data.correctAnswers;
    entity.updatedAt = new Date();

    return this.repo.save(entity);
  }

  async publish(id: string, published: boolean) {
    const entity = await this.repo.findOne({ where: { id } });
    if (!entity) throw new NotFoundException();

    entity.published = published;
    entity.updatedAt = new Date();

    await this.repo.save(entity);
    return true;
  }

  async delete(id: string): Promise<boolean> {
    const entity = await this.repo.findOne({ where: { id } });
    if (!entity) throw new NotFoundException();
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
    const entity = await this.repo.findOne({ where: { id } });
    if (!entity) throw new NotFoundException(`Entity with id ${id} not found`);
    return entity;
  }
}
