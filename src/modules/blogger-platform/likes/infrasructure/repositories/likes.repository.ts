import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { UserEntity } from '../../../../users/infrastructure/entities/user.entity';
import { LikeStatus } from '../../dto/likes.type';
import { NewestLike } from '../../dto/newest-likes.type';
import { PostLikeEntity } from '../entities/post-likes.entity';
import { CommentLikeEntity } from '../entities/comment-likes.entity';
import { UsersQueryRepository } from '../../../../users/infrastructure/repositories/users.query.repository';

@Injectable()
export class LikesRepository {
  constructor(
    @InjectRepository(PostLikeEntity)
    private readonly postLikeRepo: Repository<PostLikeEntity>,
    @InjectRepository(CommentLikeEntity)
    private readonly commentLikeRepo: Repository<CommentLikeEntity>,
    private readonly userRepo: UsersQueryRepository,
  ) {}

  async getPostUserStatus(userId: string, postId: string): Promise<LikeStatus> {
    const like = await this.postLikeRepo.findOne({
      where: { userId, postId },
    });
    return like?.status ?? LikeStatus.None;
  }

  async setPostUserStatus(userId: string, postId: string, status: LikeStatus) {
    const existing = await this.postLikeRepo.findOne({
      where: { userId, postId },
    });
    if (existing) {
      existing.status = status;
      existing.createdAt = new Date();
      await this.postLikeRepo.save(existing);
    } else {
      await this.postLikeRepo.save({
        userId,
        postId,
        status,
        createdAt: new Date(),
      });
    }
  }

  async countPostLikes(postId: string, status: LikeStatus): Promise<number> {
    return this.postLikeRepo.count({ where: { postId, status } });
  }

  async getNewestPostLikes(postId: string): Promise<NewestLike[]> {
    const likes = await this.postLikeRepo
      .createQueryBuilder('like')
      .where('like.postId = :postId AND like.status = :status', {
        postId,
        status: LikeStatus.Like,
      })
      .orderBy('like.createdAt', 'DESC')
      .limit(3)
      .getMany();

    const userIds = likes.map((l) => l.userId);

    const users = await this.userRepo.findByIds(userIds);

    return likes.map((like) => {
      const user = users.find((u) => u.id === like.userId);
      return {
        addedAt: like.createdAt.toISOString(),
        userId: like.userId,
        login: user?.login ?? 'unknown',
      };
    });
  }

  async getCommentUserStatus(
    userId: string,
    commentId: string,
  ): Promise<LikeStatus> {
    const like = await this.commentLikeRepo.findOne({
      where: { userId, commentId },
    });
    return like?.status ?? LikeStatus.None;
  }

  async setCommentUserStatus(
    userId: string,
    commentId: string,
    status: LikeStatus,
  ) {
    const existing = await this.commentLikeRepo.findOne({
      where: { userId, commentId },
    });

    if (existing) {
      existing.status = status;
      existing.createdAt = new Date();
      await this.commentLikeRepo.save(existing);
    } else {
      await this.commentLikeRepo.save({
        userId,
        commentId,
        status,
        createdAt: new Date(),
      });
    }
  }

  async countCommentLikes(
    commentId: string,
    status: LikeStatus,
  ): Promise<number> {
    return this.commentLikeRepo.count({ where: { commentId, status } });
  }
}
