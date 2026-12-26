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
import { IsIn, IsOptional, IsUUID } from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination.dto';
import { DATA_REPOSITORY, type DataRepository } from '../supabase/repository.interface';

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

class ProjectListQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsUUID()
  categoryId?: string;

  @IsOptional()
  @IsUUID()
  materialId?: string;

  @IsOptional()
  @IsIn(['true', 'false'])
  featured?: 'true' | 'false';
}

@ApiTags('projects')
@Controller('v1/projects')
class ProjectsController {
  constructor(@Inject(DATA_REPOSITORY) private readonly repo: DataRepository) {}

  @Get()
  list(@Query() query: ProjectListQueryDto) {
    return this.repo.listProjects({
      categoryId: query.categoryId,
      materialId: query.materialId,
      featured: query.featured === undefined ? undefined : query.featured === 'true',
      page: query.page,
      pageSize: query.pageSize,
    });
  }

  @Get(':slug')
  async bySlug(@Param('slug') slug: string) {
    if (!SLUG_RE.test(slug)) throw new BadRequestException('Invalid project slug');
    const project = await this.repo.getProjectBySlug(slug);
    if (!project) throw new NotFoundException('Project not found');
    return { data: project };
  }
}

@Module({ controllers: [ProjectsController] })
export class ProjectsModule {}
