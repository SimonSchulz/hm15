import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { LikeStatus } from '../../dto/likes.type';
import { CommentEntity } from 'src/modules/blogger-platform/comments/infrastructure/entities/comment.entity';

@Entity('comment_likes')
export class CommentLikeEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'enum', enum: LikeStatus })
  status!: LikeStatus;

  @Column()
  userId!: string;

  @ManyToOne(() => CommentEntity, (comment) => comment.likes, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'commentId' })
  comment!: CommentEntity;

  @Column()
  commentId!: string;

  @CreateDateColumn()
  createdAt!: Date;
}
