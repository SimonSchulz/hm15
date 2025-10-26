import { Injectable, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { BlogsQueryParams } from '../../dto/blogs-query-params.input-dto';
import { BlogViewDto } from '../../dto/blog.view-dto';
import { PaginatedViewDto } from '../../../../../core/dto/base.paginated.view-dto';
import { BlogEntity } from '../entities/blog.entity';
import { BlogSortBy } from '../../dto/blogs-sort-by';

@Injectable()
export class BlogsQueryRepository {
  constructor(private readonly dataSource: DataSource) {}

  async findAllBlogs(
    query: BlogsQueryParams,
  ): Promise<PaginatedViewDto<BlogViewDto[]>> {
    const qb = this.dataSource
      .getRepository(BlogEntity)
      .createQueryBuilder('blog');

    if (query.searchNameTerm) {
      qb.where('blog.name ILIKE :searchName', {
        searchName: `%${query.searchNameTerm}%`,
      });
    }
    const direction =
      query.sortDirection?.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
    if (query.sortBy === BlogSortBy.Name) {
      const orderExpression = `blog.${query.sortBy} COLLATE "C"`;
      qb.orderBy(orderExpression, direction);
    } else {
      qb.orderBy(`blog.${query.sortBy}`, direction);
    }
    qb.skip(query.calculateSkip()).take(query.pageSize);

    const [blogs, totalCount] = await qb.getManyAndCount();

    const items = blogs.map((blog) => BlogViewDto.mapToView(blog));

    return PaginatedViewDto.mapToView({
      items,
      totalCount,
      page: query.pageNumber,
      size: query.pageSize,
    });
  }

  async findById(id: string): Promise<BlogViewDto> {
    const blog = await this.dataSource
      .getRepository(BlogEntity)
      .createQueryBuilder('blog')
      .where('blog.id = :id', { id })
      .getOne();

    if (!blog) throw new NotFoundException('Blog not found');

    return BlogViewDto.mapToView(blog);
  }
}
