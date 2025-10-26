import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { BlogsRepository } from '../../infrastructure/repositories/blog.repository';
import { BlogInputDto } from '../../dto/blog.input-dto';
import { BlogViewDto } from '../../dto/blog.view-dto';
import { BlogEntity } from '../../infrastructure/entities/blog.entity';

export class CreateBlogCommand {
  constructor(public readonly dto: BlogInputDto) {}
}

@CommandHandler(CreateBlogCommand)
export class CreateBlogUseCase
  implements ICommandHandler<CreateBlogCommand, BlogViewDto>
{
  constructor(private readonly blogsRepository: BlogsRepository) {}

  async execute(command: CreateBlogCommand): Promise<BlogViewDto> {
    const { dto } = command;

    const newBlog = new BlogEntity();
    newBlog.name = dto.name;
    newBlog.description = dto.description;
    newBlog.websiteUrl = dto.websiteUrl;
    newBlog.isMembership = false;
    newBlog.createdAt = new Date();

    return this.blogsRepository.create(newBlog);
  }
}
