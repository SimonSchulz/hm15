import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { BlogInputDto } from '../dto/blog.input-dto';
import { BlogViewDto } from '../dto/blog.view-dto';
import { BlogEntity } from '../infrastructure/entities/blog.entity';

@Injectable()
export class BlogsRepository {
  constructor(
    @InjectRepository(BlogEntity)
    private readonly blogsRepo: Repository<BlogEntity>,
    private readonly dataSource: DataSource,
  ) {}

  // Создание нового блога
  async create(newBlog: BlogEntity): Promise<BlogEntity> {
    return this.blogsRepo.save(newBlog);
  }

  // Обновление блога
  async update(id: string, dto: BlogInputDto): Promise<void> {
    const updateResult = await this.blogsRepo.update(id, {
      name: dto.name,
      description: dto.description,
      websiteUrl: dto.websiteUrl,
    });

    if (updateResult.affected === 0) {
      throw new NotFoundException('Blog not exist');
    }
  }

  async delete(id: string): Promise<void> {
    const deleteResult = await this.blogsRepo.delete(id);
    if (deleteResult.affected === 0) {
      throw new NotFoundException('Blog not exist');
    }
  }

  async findAll(
    page: number,
    pageSize: number,
    sortBy: keyof BlogEntity = 'createdAt',
    sortDirection: 'ASC' | 'DESC' = 'ASC',
    searchName?: string,
  ): Promise<BlogViewDto[]> {
    const query = this.blogsRepo.createQueryBuilder('blog');

    if (searchName) {
      query.where('blog.name ILIKE :searchName', {
        searchName: `%${searchName}%`,
      });
    }

    query
      .orderBy(`blog.${sortBy}`, sortDirection)
      .skip((page - 1) * pageSize)
      .take(pageSize);

    const blogs = await query.getMany();

    return blogs.map(BlogViewDto.mapToView);
  }

  async findById(id: string): Promise<BlogEntity | null> {
    return this.blogsRepo.findOne({ where: { id } });
  }
}
