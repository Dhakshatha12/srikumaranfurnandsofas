import { Controller, Get, Module, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthGuard, type AuthenticatedRequest } from '../../guards/auth.guard';

@ApiTags('auth')
@ApiBearerAuth()
@Controller('v1/auth')
class AuthController {
  @UseGuards(AuthGuard)
  @Get('me')
  me(@Req() req: AuthenticatedRequest) {
    return { data: req.user };
  }
}

@Module({ controllers: [AuthController] })
export class AuthModule {}
