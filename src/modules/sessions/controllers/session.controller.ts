import {
  Controller,
  Delete,
  Get,
  Param,
  Req,
  UseGuards,
  HttpCode,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import type { Request } from 'express';
import { RefreshTokenGuard } from '../../auth/guards/bearer/refresh.guard';
import { GetAllSessionsQuery } from '../application/query/get-all-sessions.usecase';
import { DeleteOtherSessionsCommand } from '../application/session-usecases/delete-other-sessions.usecase';
import { GetSessionByDeviceQuery } from '../application/query/get-session-by-device.usecase';
import { DeleteSessionByDeviceCommand } from '../application/session-usecases/delete-session.usecase';
import { SessionDeviceEntity } from '../infrastructure/entities/session-device.entity';
import { CurrentDevice } from '../../../core/decorators/transform/extract-device-from-token';
import { SkipThrottle } from '@nestjs/throttler';

@SkipThrottle()
@Controller('security/devices')
@UseGuards(RefreshTokenGuard)
export class SessionsController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Get()
  async getAllSessions(
    @Req() req: Request,
    @CurrentDevice() device: { userId: string; deviceId: string },
  ) {
    const sessions: SessionDeviceEntity[] = await this.queryBus.execute(
      new GetAllSessionsQuery(device.userId),
    );
    return sessions.map((s: SessionDeviceEntity) => ({
      ip: s.ip,
      title: s.title,
      lastActiveDate: s.lastActiveDate,
      deviceId: s.deviceId,
    }));
  }

  @Delete()
  @HttpCode(204)
  async deleteOtherSessions(
    @Req() req: Request,
    @CurrentDevice() device: { userId: string; deviceId: string },
  ) {
    await this.commandBus.execute(
      new DeleteOtherSessionsCommand(device.userId, device.deviceId),
    );
  }

  @Delete(':deviceId')
  @HttpCode(204)
  async deleteByDeviceId(
    @Req() req: Request,
    @Param('deviceId') deviceId: string,
    @CurrentDevice() device: { userId: string; deviceId: string },
  ) {
    const session: SessionDeviceEntity | null = await this.queryBus.execute(
      new GetSessionByDeviceQuery(deviceId),
    );
    if (!session) throw new NotFoundException('Session not found');

    if (session.userId !== device.userId) {
      throw new ForbiddenException('Cannot delete session of another user');
    }

    await this.commandBus.execute(new DeleteSessionByDeviceCommand(deviceId));
  }
}
