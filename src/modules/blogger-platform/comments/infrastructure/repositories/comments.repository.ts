import { Injectable, NotFoundException } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { CommentInputDto } from '../../dto/comment.input.dto';
import { CommentEntity } from '../entities/comment.entity';

@Injectable()
export class CommentsRepository {
  private readonly repo: Repository<CommentEntity>;

  constructor(private readonly dataSource: DataSource) {
    this.repo = this.dataSource.getRepository(CommentEntity);
  }

  async create(newComment: CommentEntity): Promise<CommentEntity> {
    const comment = this.repo.create(newComment); // создаём сущность
    return this.repo.save(comment); // сохраняем
  }

  async delete(id: string): Promise<void> {
    const result = await this.repo.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException('Comment not found');
    }
  }

  async update(id: string, dto: CommentInputDto): Promise<void> {
    const result = await this.repo.update(id, { content: dto.content });
    if (result.affected === 0) {
      throw new NotFoundException('Comment not found');
    }
  }
}
