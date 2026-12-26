import {
  BadRequestException,
  Controller,
  Get,
  Inject,
  Module,
  NotFoundException,
  Param,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { DATA_REPOSITORY, type DataRepository } from '../supabase/repository.interface';

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

@ApiTags('visualizer')
@Controller('v1/visualizer')
class VisualizerController {
  constructor(@Inject(DATA_REPOSITORY) private readonly repo: DataRepository) {}

  @Get()
  async list() {
    const data = await this.repo.listVisualizerModels();
    return { data };
  }

  @Get(':slug')
  async bySlug(@Param('slug') slug: string) {
    if (!SLUG_RE.test(slug)) throw new BadRequestException('Invalid model slug');
    const data = await this.repo.getVisualizerModelBySlug(slug);
    if (!data) throw new NotFoundException('3D visualizer model not found');
    return { data };
  }
}

@Module({ controllers: [VisualizerController] })
export class VisualizerModule {}
