import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { PostEntity } from '../../../posts/infrastructure/entities/posts.entity';
import { CommentLikeEntity } from '../../../likes/infrasructure/entities/comment-likes.entity';

@Entity('comments')
export class CommentEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'text' })
  content!: string;

  @Column({ type: 'uuid' })
  userId!: string;

  @Column({ type: 'varchar', length: 255 })
  userLogin!: string;

  @Column({ type: 'uuid' })
  postId!: string;

  @Column({ type: 'timestamp' })
  createdAt!: Date;

  @ManyToOne(() => PostEntity, (post) => post.comments, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'postId' })
  post!: PostEntity;

  @OneToMany(() => CommentLikeEntity, (like) => like.comment)
  likes!: CommentLikeEntity[];
}
