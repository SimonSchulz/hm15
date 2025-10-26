import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  JoinColumn,
} from 'typeorm';
import { LikeStatus } from '../../dto/likes.type';
import { PostEntity } from '../../../posts/infrastructure/entities/posts.entity';

@Entity('post_likes')
export class PostLikeEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'enum', enum: LikeStatus })
  status!: LikeStatus;

  @Column()
  userId!: string;

  @ManyToOne(() => PostEntity, (post) => post.likes, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'postId' })
  post!: PostEntity;

  @Column()
  postId!: string;

  @CreateDateColumn()
  createdAt!: Date;
}
