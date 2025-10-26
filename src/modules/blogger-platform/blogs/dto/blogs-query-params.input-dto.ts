import { BlogSortBy } from './blogs-sort-by';
import { BaseQueryParams } from '../../../../core/dto/base.query-params.input-dto';
import { IsEnum, IsOptional } from 'class-validator';

export class BlogsQueryParams extends BaseQueryParams {
  @IsOptional()
  @IsEnum(BlogSortBy)
  sortBy = BlogSortBy.CreatedAt;
  @IsOptional()
  searchNameTerm: string | null = null;
}
