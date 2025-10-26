import { IQuery, IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { Injectable } from '@nestjs/common';
import { SessionDevicesQueryRepository } from '../../infrastructure/repositories/session.query.repository';
import { SessionDeviceEntity } from '../../infrastructure/entities/session-device.entity';

export class GetSessionByDeviceQuery implements IQuery {
  constructor(public readonly deviceId: string) {}
}

@QueryHandler(GetSessionByDeviceQuery)
@Injectable()
export class GetSessionByDeviceHandler
  implements IQueryHandler<GetSessionByDeviceQuery, SessionDeviceEntity | null>
{
  constructor(private readonly repository: SessionDevicesQueryRepository) {}

  async execute(
    query: GetSessionByDeviceQuery,
  ): Promise<SessionDeviceEntity | null> {
    return this.repository.findSessionByDeviceId(query.deviceId);
  }
}
