import { Injectable, NotFoundException } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { PostInputDto } from '../../dto/post.input.dto';
import { PostViewDto } from '../../dto/post.view-dto';
import { ExtendedLikesInfo } from '../../../likes/dto/extended-likes-info.dto';
import { PostEntity } from '../entities/posts.entity';

@Injectable()
export class PostsRepository {
  private readonly repo: Repository<PostEntity>;

  constructor(private readonly dataSource: DataSource) {
    this.repo = this.dataSource.getRepository(PostEntity);
  }

  async create(newPostData: PostEntity): Promise<PostViewDto> {
    const newPost = this.repo.create(newPostData);
    await this.repo.save(newPost);

    const extendedLikesInfo = ExtendedLikesInfo.defaultValues();
    return PostViewDto.mapToView(newPost, extendedLikesInfo);
  }

  async update(id: string, dto: PostInputDto): Promise<void> {
    const result = await this.repo.update(id, {
      title: dto.title,
      shortDescription: dto.shortDescription,
      content: dto.content,
      blogId: dto.blogId,
    });

    if (result.affected === 0) {
      throw new NotFoundException('Post not exist');
    }
  }

  async delete(id: string): Promise<void> {
    const result = await this.repo.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException('Post not exist');
    }
  }
}
