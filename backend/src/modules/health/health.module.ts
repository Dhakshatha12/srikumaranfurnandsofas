import { Controller, Get, Inject, Module } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import type { BackendEnv } from '../../config/env';
import { BACKEND_ENV } from '../supabase/repository.interface';

@ApiTags('health')
@Controller()
class HealthController {
  constructor(@Inject(BACKEND_ENV) private readonly env: BackendEnv) {}

  private payload() {
    return {
      data: {
        status: 'ok',
        service: 'sri-kumaran-furn-sofas-backend',
        framework: 'nestjs',
        dataSource: this.env.dataSource,
        supabaseConnected: this.env.dataSource === 'supabase',
        environment: this.env.nodeEnv,
      },
    };
  }

  @Get('health')
  health() {
    return this.payload();
  }

  @Get('v1/health')
  healthV1() {
    return this.payload();
  }
}

@Module({ controllers: [HealthController] })
export class HealthModule {}
