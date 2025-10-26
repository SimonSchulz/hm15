import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { BlogEntity } from '../../../blogs/infrastructure/entities/blog.entity';
import { CommentEntity } from '../../../comments/infrastructure/entities/comment.entity';
import { PostLikeEntity } from '../../../likes/infrasructure/entities/post-likes.entity';

@Entity('posts')
export class PostEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  title!: string;

  @Column()
  shortDescription!: string;

  @Column()
  content!: string;

  @Column()
  createdAt!: Date;

  @Column()
  blogId!: string;

  @Column()
  blogName!: string;

  @ManyToOne(() => BlogEntity, (blog) => blog.posts, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'blogId' })
  blog!: BlogEntity;

  @OneToMany(() => CommentEntity, (comment) => comment.post)
  comments!: CommentEntity[];

  @OneToMany(() => PostLikeEntity, (like) => like.post)
  likes!: PostLikeEntity[];
}
