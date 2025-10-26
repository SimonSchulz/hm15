import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { SessionDeviceEntity } from '../entities/session-device.entity';

@Injectable()
export class SessionDevicesQueryRepository {
  constructor(
    @InjectRepository(SessionDeviceEntity)
    private readonly sessionDeviceRepo: Repository<SessionDeviceEntity>,
  ) {}

  async findAllByUserId(userId: string): Promise<SessionDeviceEntity[]> {
    return this.sessionDeviceRepo.find({ where: { userId } });
  }

  async findSessionByDeviceId(
    deviceId: string,
  ): Promise<SessionDeviceEntity | null> {
    return this.sessionDeviceRepo.findOne({ where: { deviceId } });
  }
}
