import { Injectable, NotFoundException } from '@nestjs/common';
import { PostsRepository } from '../infrastructure/repositories/post.repository';
import { PostInputDto } from '../dto/post.input.dto';
import { PostInputWithoutBlogIdDto } from '../dto/post.input-without-blogId.dto';
import { BlogsQueryRepository } from '../../blogs/infrastructure/repositories/blogs.query.repository';
import { PostEntity } from '../infrastructure/entities/posts.entity';

@Injectable()
export class PostService {
  constructor(
    private readonly postsRepository: PostsRepository,
    private readonly blogsQueryRepository: BlogsQueryRepository,
  ) {}

  async create(dto: PostInputDto) {
    const blog = await this.blogsQueryRepository.findById(dto.blogId);
    if (!blog) {
      throw new NotFoundException('Blog not found');
    }

    const newPost = new PostEntity();
    newPost.title = dto.title;
    newPost.shortDescription = dto.shortDescription;
    newPost.content = dto.content;
    newPost.blogId = dto.blogId;
    newPost.blogName = blog.name;
    newPost.createdAt = new Date();

    return this.postsRepository.create(newPost);
  }

  async createByBlogId(dto: PostInputWithoutBlogIdDto, blogId: string) {
    const blog = await this.blogsQueryRepository.findById(blogId);
    if (!blog) {
      throw new NotFoundException('Blog not found');
    }

    const newPost = new PostEntity();
    newPost.title = dto.title;
    newPost.shortDescription = dto.shortDescription;
    newPost.content = dto.content;
    newPost.blogId = blogId;
    newPost.blogName = blog.name;
    newPost.createdAt = new Date();
    return this.postsRepository.create(newPost);
  }

  async update(id: string, dto: PostInputDto): Promise<void> {
    await this.postsRepository.update(id, {
      title: dto.title,
      shortDescription: dto.shortDescription,
      content: dto.content,
      blogId: dto.blogId,
    });
  }

  async delete(id: string): Promise<void> {
    await this.postsRepository.delete(id);
  }
}
