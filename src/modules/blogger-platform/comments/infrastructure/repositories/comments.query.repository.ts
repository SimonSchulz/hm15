import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { CommentsQueryParams } from '../../dto/comments-query-params.input.dto';
import { PaginatedViewDto } from '../../../../../core/dto/base.paginated.view-dto';
import { CommentsViewDto } from '../../dto/comments.view-dto';
import { CommandBus } from '@nestjs/cqrs';
import { GetLikesInfoCommand } from '../../../likes/application/commands/likes.commands';
import { LikesInfo } from '../../../likes/dto/likes-info.dto';
import { CommentEntity } from '../entities/comment.entity';

@Injectable()
export class CommentsQueryRepository {
  constructor(
    private readonly dataSource: DataSource,
    private readonly commandBus: CommandBus,
  ) {}

  async findById(id: string, userId?: string) {
    const comment = await this.dataSource
      .getRepository(CommentEntity)
      .createQueryBuilder('comment')
      .where('comment.id = :id', { id })
      .getOne();

    if (!comment) return false;

    const likesInfo: LikesInfo = await this.commandBus.execute(
      new GetLikesInfoCommand(id, userId),
    );

    return CommentsViewDto.mapToView(comment, likesInfo);
  }

  async findCommentsByPostId(
    postId: string,
    query: CommentsQueryParams,
    userId?: string,
  ) {
    const repo = this.dataSource.getRepository(CommentEntity);
    const direction =
      query.sortDirection?.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
    const [comments, totalCount] = await repo
      .createQueryBuilder('comment')
      .where('comment.postId = :postId', { postId })
      .orderBy(`comment.${query.sortBy}`, direction)
      .skip(query.calculateSkip())
      .take(query.pageSize)
      .getManyAndCount();

    const items = await Promise.all(
      comments.map(async (comment) => {
        const likesInfo: LikesInfo = await this.commandBus.execute(
          new GetLikesInfoCommand(comment.id, userId),
        );
        return CommentsViewDto.mapToView(comment, likesInfo);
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
