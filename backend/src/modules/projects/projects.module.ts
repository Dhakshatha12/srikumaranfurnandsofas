import {
  BadRequestException,
  Controller,
  Get,
  Inject,
  Module,
  NotFoundException,
  Param,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { IsIn, IsOptional } from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination.dto';
import { DATA_REPOSITORY, type DataRepository } from '../supabase/repository.interface';

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

class CreationListQueryDto extends PaginationQueryDto {
  @IsOptional()
  category?: string;

  @IsOptional()
  material?: string;

  @IsOptional()
  @IsIn(['true', 'false'])
  featured?: 'true' | 'false';
}

@ApiTags('creations')
@Controller('v1/creations')
class ProjectsController {
  constructor(@Inject(DATA_REPOSITORY) private readonly repo: DataRepository) {}

  @Get()
  list(@Query() query: CreationListQueryDto) {
    return this.repo.listCreations({
      category: query.category,
      material: query.material,
      featured: query.featured === undefined ? undefined : query.featured === 'true',
      page: query.page,
      pageSize: query.pageSize,
    });
  }

  @Get(':slug')
  async bySlug(@Param('slug') slug: string) {
    if (!SLUG_RE.test(slug)) throw new BadRequestException('Invalid project slug');
    const project = await this.repo.getCreationBySlug(slug);
    if (!project) throw new NotFoundException('Project not found');
    return { data: project };
  }
}

@Module({ controllers: [ProjectsController] })
export class ProjectsModule {}
