import { Injectable } from '@nestjs/common';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { PostsQueryParams } from '../../dto/posts-query-params.input-dto';
import { PostViewDto } from '../../dto/post.view-dto';
import { ExtendedLikesInfo } from '../../../likes/dto/extended-likes-info.dto';
import { PaginatedViewDto } from '../../../../../core/dto/base.paginated.view-dto';
import { CommandBus } from '@nestjs/cqrs';
import { GetExtendedLikesInfoCommand } from '../../../likes/application/commands/likes.commands';
import { PostEntity } from '../entities/posts.entity';

@Injectable()
export class PostsQueryRepository {
  constructor(
    @InjectRepository(PostEntity)
    private readonly postsRepository: Repository<PostEntity>,
    private readonly commandBus: CommandBus,
  ) {}

  private buildPostsQuery(
    queryParams: PostsQueryParams,
    blogId?: string,
  ): SelectQueryBuilder<PostEntity> {
    let qb = this.postsRepository.createQueryBuilder('post');

    if (blogId) {
      qb = qb.where('post.blogId = :blogId', { blogId });
    }

    if (queryParams.searchNameTerm) {
      qb = qb.andWhere('post.title ILIKE :search', {
        search: `%${queryParams.searchNameTerm}%`,
      });
    }
    const direction =
      queryParams.sortDirection?.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
    qb = qb
      .orderBy(`post.${queryParams.sortBy}`, direction)
      .skip(queryParams.calculateSkip())
      .take(queryParams.pageSize);

    return qb;
  }

  async findById(id: string, userId?: string): Promise<PostViewDto | boolean> {
    const post = await this.postsRepository
      .createQueryBuilder('post')
      .where('post.id = :id', { id })
      .getOne();

    if (!post) return false;

    const extendedLikesInfo: ExtendedLikesInfo = await this.commandBus.execute(
      new GetExtendedLikesInfoCommand(post.id, userId),
    );

    return PostViewDto.mapToView(post, extendedLikesInfo);
  }

  async findAllPosts(
    query: PostsQueryParams,
    userId?: string,
  ): Promise<PaginatedViewDto<PostViewDto[]>> {
    const qb = this.buildPostsQuery(query);
    const [posts, totalCount] = await qb.getManyAndCount();

    const items = await Promise.all(
      posts.map(async (post) => {
        const extendedLikesInfo: ExtendedLikesInfo =
          await this.commandBus.execute(
            new GetExtendedLikesInfoCommand(post.id, userId),
          );
        return PostViewDto.mapToView(post, extendedLikesInfo);
      }),
    );

    return PaginatedViewDto.mapToView({
      items,
      totalCount,
      page: query.pageNumber,
      size: query.pageSize,
    });
  }

  async findPostsByBlogId(
    blogId: string,
    query: PostsQueryParams,
    userId?: string,
  ): Promise<PaginatedViewDto<PostViewDto[]>> {
    const qb = this.buildPostsQuery(query, blogId);
    const [posts, totalCount] = await qb.getManyAndCount();

    const items = await Promise.all(
      posts.map(async (post) => {
        const extendedLikesInfo: ExtendedLikesInfo =
          await this.commandBus.execute(
            new GetExtendedLikesInfoCommand(post.id, userId),
          );
        return PostViewDto.mapToView(post, extendedLikesInfo);
      }),
    );

    return PaginatedViewDto.mapToView({
      items,
      totalCount,
      page: query.pageNumber,
      size: query.pageSize,
    });
  }
}
