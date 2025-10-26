import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { CommentsRepository } from '../../infrastructure/repositories/comments.repository';
import { CommentInputDto } from '../../dto/comment.input.dto';
import { RequestDataEntity } from '../../../../../core/dto/request.data.entity';
import { CommentsViewDto } from '../../dto/comments.view-dto';
import { LikesInfo } from '../../../likes/dto/likes-info.dto';
import { CommentEntity } from '../../infrastructure/entities/comment.entity';

export class CreateCommentCommand {
  constructor(
    public readonly dto: CommentInputDto,
    public readonly info: RequestDataEntity,
    public readonly postId: string,
  ) {}
}

@CommandHandler(CreateCommentCommand)
export class CreateCommentUseCase
  implements ICommandHandler<CreateCommentCommand, CommentsViewDto>
{
  constructor(private readonly commentsRepository: CommentsRepository) {}

  async execute(command: CreateCommentCommand): Promise<CommentsViewDto> {
    const { dto, info, postId } = command;

    const newComment = new CommentEntity();
    newComment.content = dto.content;
    newComment.userId = info.userId;
    newComment.userLogin = info.userLogin;
    newComment.postId = postId;
    newComment.createdAt = new Date();

    const result = await this.commentsRepository.create(newComment);

    return CommentsViewDto.mapToView(result, LikesInfo.defaultValues());
  }
}
