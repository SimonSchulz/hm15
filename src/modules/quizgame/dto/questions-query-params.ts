import { IsEnum, IsOptional, IsString } from 'class-validator';
import { BaseQueryParams } from '../../../core/dto/base.query-params.input-dto';
import { QuestionSortBy } from './question-sort-by';

export enum PublishedStatus {
  All = 'all',
  Published = 'published',
  NotPublished = 'notPublished',
}

export class QuizQuestionsQueryParams extends BaseQueryParams {
  @IsOptional()
  @IsString()
  bodySearchTerm?: string | null = null;

  @IsOptional()
  @IsEnum(PublishedStatus)
  publishedStatus: PublishedStatus = PublishedStatus.All;

  @IsOptional()
  @IsEnum(QuestionSortBy)
  sortBy = QuestionSortBy.CreatedAt;
}
