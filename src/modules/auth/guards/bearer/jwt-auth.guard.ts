import {
  Injectable,
  UnauthorizedException,
  ExecutionContext,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Reflector } from '@nestjs/core';
import { RequestDataEntity } from '../../../../core/dto/request.data.entity';
import { IS_PUBLIC_KEY } from '../../../../core/decorators/validation/public.decorator';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(private reflector: Reflector) {
    super();
  }

  canActivate(context: ExecutionContext) {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) return true; // ← выключает guard

    return super.canActivate(context);
  }

  handleRequest<TUser = RequestDataEntity>(err: any, user: TUser) {
    if (err || !user) {
      throw new UnauthorizedException();
    }
    return user;
  }
}
