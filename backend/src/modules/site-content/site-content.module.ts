import { Controller, Get, Inject, Module } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { DATA_REPOSITORY, type DataRepository } from '../supabase/repository.interface';

@ApiTags('site-content')
@Controller('v1/site-content')
class SiteContentController {
  constructor(@Inject(DATA_REPOSITORY) private readonly repo: DataRepository) {}

  @Get()
  async getPublicContent() {
    const data = await this.repo.getSiteContent();
    return { data };
  }
}

@Module({ controllers: [SiteContentController] })
export class SiteContentModule {}
