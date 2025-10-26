import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { PostEntity } from '../../../posts/infrastructure/entities/posts.entity';

@Entity('blogs')
export class BlogEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  name!: string;

  @Column()
  description!: string;

  @Column()
  websiteUrl!: string;

  @Column()
  isMembership!: boolean;

  @Column()
  createdAt!: Date;

  @OneToMany(() => PostEntity, (post) => post.blog)
  posts!: PostEntity[];
}
