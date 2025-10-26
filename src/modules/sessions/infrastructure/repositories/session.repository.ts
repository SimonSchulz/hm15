import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { SessionDeviceEntity } from '../entities/session-device.entity';

@Injectable()
export class SessionDevicesRepository {
  constructor(
    @InjectRepository(SessionDeviceEntity)
    private readonly sessionDeviceRepo: Repository<SessionDeviceEntity>,
  ) {}

  async create(
    sessionDevice: SessionDeviceEntity,
  ): Promise<SessionDeviceEntity> {
    const created = this.sessionDeviceRepo.create(sessionDevice);
    await this.sessionDeviceRepo.save(created);
    return created;
  }

  async updateLastActiveDate(deviceId: string, iat: Date): Promise<void> {
    await this.sessionDeviceRepo.update({ deviceId }, { lastActiveDate: iat });
  }

  async deleteAllExcept(userId: string, deviceId: string): Promise<void> {
    await this.sessionDeviceRepo
      .createQueryBuilder()
      .delete()
      .from(SessionDeviceEntity)
      .where('userId = :userId', { userId })
      .andWhere('deviceId != :deviceId', { deviceId })
      .execute();
  }

  async deleteByDeviceId(deviceId: string): Promise<boolean> {
    const result = await this.sessionDeviceRepo.delete({ deviceId });
    return result.affected === 1;
  }
}
