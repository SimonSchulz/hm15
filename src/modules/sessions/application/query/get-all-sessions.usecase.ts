import { IQuery, IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { Injectable } from '@nestjs/common';
import { SessionDevicesQueryRepository } from '../../infrastructure/repositories/session.query.repository';
import { SessionDeviceEntity } from '../../infrastructure/entities/session-device.entity';

export class GetAllSessionsQuery implements IQuery {
  constructor(public readonly userId: string) {}
}

@QueryHandler(GetAllSessionsQuery)
@Injectable()
export class GetAllSessionsHandler
  implements IQueryHandler<GetAllSessionsQuery, SessionDeviceEntity[]>
{
  constructor(private readonly repository: SessionDevicesQueryRepository) {}

  async execute(query: GetAllSessionsQuery): Promise<SessionDeviceEntity[]> {
    return this.repository.findAllByUserId(query.userId);
  }
}
