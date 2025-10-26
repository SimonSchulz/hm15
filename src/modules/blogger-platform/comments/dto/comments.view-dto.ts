import { LikesInfo } from '../../likes/dto/likes-info.dto';
import { CommentEntity } from '../infrastructure/entities/comment.entity';

export class CommentsViewDto {
  id!: string;
  content!: string;
  commentatorInfo!: {
    userId: string;
    userLogin: string;
  };
  createdAt!: Date;
  likesInfo!: LikesInfo;

  static mapToView(
    comment: CommentEntity,
    likesInfo: LikesInfo,
  ): CommentsViewDto {
    const dto = new CommentsViewDto();
    dto.id = comment.id.toString();
    dto.content = comment.content;
    dto.commentatorInfo = {
      userId: comment.userId,
      userLogin: comment.userLogin,
    };
    dto.createdAt = comment.createdAt;
    dto.likesInfo = likesInfo;
    return dto;
  }
}
