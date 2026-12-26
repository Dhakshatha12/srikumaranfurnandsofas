import { Controller, Get, Inject, Module, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { DATA_REPOSITORY, type DataRepository } from '../supabase/repository.interface';

@ApiTags('site-settings')
@Controller('v1/site-settings')
class SiteContentController {
  constructor(@Inject(DATA_REPOSITORY) private readonly repo: DataRepository) {}

  @Get()
  async getPublicSettings(@Query('keys') keysRaw?: string) {
    const keys = keysRaw
      ? keysRaw
          .split(',')
          .map((k) => k.trim())
          .filter(Boolean)
      : undefined;
    const data = await this.repo.getSiteSettings(keys);
    return { data };
  }
}

@Module({ controllers: [SiteContentController] })
export class SiteContentModule {}
