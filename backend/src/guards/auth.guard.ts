import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Inject,
  Injectable,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request } from 'express';
import type { AuthUserContext } from '../common/interfaces/api.interfaces';
import { TOKEN_VERIFIER, type TokenVerifier } from '../modules/supabase/repository.interface';

export interface AuthenticatedRequest extends Request {
  user?: AuthUserContext;
}

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(@Inject(TOKEN_VERIFIER) private readonly verifier: TokenVerifier | null) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    if (!this.verifier) {
      throw new ServiceUnavailableException(
        'Authentication verifier is not configured until Supabase Auth is connected',
      );
    }

    const req = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const authHeader = req.headers.authorization;
    const match = typeof authHeader === 'string' ? /^Bearer\s+(.+)$/i.exec(authHeader.trim()) : null;
    const token = match?.[1]?.trim();

    if (!token) {
      throw new UnauthorizedException('Missing Bearer access token');
    }

    const user = await this.verifier(token);
    if (!user) {
      throw new UnauthorizedException('Invalid or expired access token');
    }
    if (!user.isActive) {
      throw new ForbiddenException('Account is deactivated');
    }

    req.user = user;
    return true;
  }
}
