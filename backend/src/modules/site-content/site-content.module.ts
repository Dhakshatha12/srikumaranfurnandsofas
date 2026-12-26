import { Controller, Get, Inject, Module, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength } from 'class-validator';
import { DATA_REPOSITORY, type DataRepository } from '../supabase/repository.interface';

class SiteSettingsQueryDto {
  @IsOptional()
  @IsString()
  @MaxLength(500)
  keys?: string;
}

@ApiTags('site-settings')
@Controller('v1/site-settings')
class SiteContentController {
  constructor(@Inject(DATA_REPOSITORY) private readonly repo: DataRepository) {}

  @Get()
  async getPublicSettings(@Query() query: SiteSettingsQueryDto) {
    const keys = query.keys
      ? query.keys
          .split(',')
          .map((k) => k.trim())
          .filter(Boolean)
          .slice(0, 50)
      : undefined;
    const data = await this.repo.getSiteSettings(keys);
    return { data };
  }
}

@Module({ controllers: [SiteContentController] })
export class SiteContentModule {}
