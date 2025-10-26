import { Module } from '@nestjs/common';
import { BlogsSaController } from './blogs/controllers/blogs.controller';
import { BlogsQueryRepository } from './blogs/infrastructure/repositories/blogs.query.repository';
import { BlogsRepository } from './blogs/infrastructure/repositories/blog.repository';
import { PostService } from './posts/application/post.service';
import { PostsQueryRepository } from './posts/infrastructure/repositories/posts.query.repository';
import { PostsRepository } from './posts/infrastructure/repositories/post.repository';
import { UsersModule } from '../users/users.module';
import { CommentsController } from './comments/controllers/comment.controller';
import { PostsController } from './posts/controllers/posts.controller';
import { CommentsQueryRepository } from './comments/infrastructure/repositories/comments.query.repository';
import { CommentsRepository } from './comments/infrastructure/repositories/comments.repository';
import { LikesRepository } from './likes/infrasructure/repositories/likes.repository';
import { CreateBlogUseCase } from './blogs/application/usecases/create-blog.usecase';
import { UpdateBlogUseCase } from './blogs/application/usecases/update-blog.usecase';
import { DeleteBlogUseCase } from './blogs/application/usecases/delete-blog.usecase';
import { CreateCommentUseCase } from './comments/application/usecases/create-comment.usecase';
import { UpdateCommentUseCase } from './comments/application/usecases/update-comment.usecase';
import { DeleteCommentUseCase } from './comments/application/usecases/delete-comment.usecase';
import { CqrsModule } from '@nestjs/cqrs';
import { GetLikesInfoHandler } from './likes/application/usecases/get-likes-info.usecase';
import { GetExtendedLikesInfoHandler } from './likes/application/usecases/get-extended-info.usecase';
import { UpdateLikeStatusHandler } from './likes/application/usecases/update-like-status';
import { SessionDeviceEntity } from '../sessions/infrastructure/entities/session-device.entity';
import { SessionsModule } from '../sessions/session.module';
import { BlogsController } from './blogs/controllers/blogs.controller2';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BlogEntity } from './blogs/infrastructure/entities/blog.entity';
import { PostLikeEntity } from './likes/infrasructure/entities/post-likes.entity';
import { PostEntity } from './posts/infrastructure/entities/posts.entity';
import { CommentEntity } from './comments/infrastructure/entities/comment.entity';
import { CommentLikeEntity } from './likes/infrasructure/entities/comment-likes.entity';
const blogUseCases = [CreateBlogUseCase, UpdateBlogUseCase, DeleteBlogUseCase];
const commentUseCases = [
  CreateCommentUseCase,
  UpdateCommentUseCase,
  DeleteCommentUseCase,
];
const likesUseCases = [
  GetLikesInfoHandler,
  GetExtendedLikesInfoHandler,
  UpdateLikeStatusHandler,
];

@Module({
  imports: [
    CqrsModule,
    UsersModule,
    SessionsModule,
    TypeOrmModule.forFeature([
      BlogEntity,
      CommentEntity,
      PostEntity,
      PostLikeEntity,
      CommentLikeEntity,
      SessionDeviceEntity,
    ]),
  ],
  controllers: [
    BlogsSaController,
    BlogsController,
    PostsController,
    CommentsController,
  ],
  providers: [
    ...likesUseCases,
    ...blogUseCases,
    ...commentUseCases,
    BlogsQueryRepository,
    BlogsRepository,
    PostService,
    PostsQueryRepository,
    PostsRepository,
    CommentsQueryRepository,
    CommentsRepository,
    LikesRepository,
  ],
  exports: [],
})
export class BloggerPlatformModule {}
