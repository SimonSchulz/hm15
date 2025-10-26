import { BlogEntity } from '../infrastructure/entities/blog.entity';

export class BlogViewDto {
  id!: string;
  name!: string;
  description!: string;
  websiteUrl!: string;
  isMembership!: boolean;
  createdAt!: Date;

  static mapToView(blog: BlogEntity): BlogViewDto {
    const dto = new BlogViewDto();
    dto.id = blog.id.toString();
    dto.name = blog.name;
    dto.description = blog.description;
    dto.isMembership = blog.isMembership;
    dto.createdAt = blog.createdAt;
    dto.websiteUrl = blog.websiteUrl;
    return dto;
  }
}
