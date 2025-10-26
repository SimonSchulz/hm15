import { Injectable, NotFoundException } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { BlogInputDto } from '../../dto/blog.input-dto';
import { BlogViewDto } from '../../dto/blog.view-dto';
import { BlogEntity } from '../entities/blog.entity';

@Injectable()
export class BlogsRepository {
  private readonly repo: Repository<BlogEntity>;

  constructor(private readonly dataSource: DataSource) {
    this.repo = dataSource.getRepository(BlogEntity);
  }

  async create(newBlog: Partial<BlogEntity>): Promise<BlogViewDto> {
    const createdBlog = this.repo.create(newBlog); // создаёт entity, но ещё не сохраняет
    await this.repo.save(createdBlog); // сохраняем в БД
    return BlogViewDto.mapToView(createdBlog);
  }

  async update(id: string, dto: BlogInputDto): Promise<void> {
    const updateResult = await this.repo.update(id, {
      name: dto.name,
      description: dto.description,
      websiteUrl: dto.websiteUrl,
    });

    if (updateResult.affected === 0) {
      throw new NotFoundException('Blog not exist');
    }
  }

  async delete(id: string): Promise<void> {
    const deleteResult = await this.repo.delete(id);
    if (deleteResult.affected === 0) {
      throw new NotFoundException('Blog not exist');
    }
  }
}
