import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('session_devices')
export class SessionDeviceEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  userId!: string;

  @Column()
  deviceId!: string;

  @Column()
  ip!: string;

  @Column()
  title!: string;

  @Column({ type: 'timestamp' })
  lastActiveDate!: Date;
}
