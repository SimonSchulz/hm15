import { ExtendedLikesInfo } from '../../likes/dto/extended-likes-info.dto';
import { PostEntity } from '../infrastructure/entities/posts.entity';

export class PostViewDto {
  id!: string;
  title!: string;
  shortDescription!: string;
  content!: string;
  blogId!: string;
  blogName!: string;
  createdAt!: Date;
  extendedLikesInfo!: ExtendedLikesInfo;

  static mapToView(
    post: PostEntity,
    extendedLikesInfo: ExtendedLikesInfo,
  ): PostViewDto {
    const dto = new PostViewDto();
    dto.title = post.title;
    dto.blogId = post.blogId;
    dto.title = post.title;
    dto.content = post.content;
    dto.blogName = post.blogName;
    dto.shortDescription = post.shortDescription;
    dto.createdAt = post.createdAt;
    dto.id = post.id.toString();
    dto.extendedLikesInfo = extendedLikesInfo;
    return dto;
  }
}
