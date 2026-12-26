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
import { ModelListQueryDto } from '../../common/dto/pagination.dto';
import { DATA_REPOSITORY, type DataRepository } from '../supabase/repository.interface';

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

@ApiTags('models')
@Controller('v1/models')
class ProductsController {
  constructor(@Inject(DATA_REPOSITORY) private readonly repo: DataRepository) {}

  @Get()
  list(@Query() query: ModelListQueryDto) {
    return this.repo.listModels({
      category: query.category,
      featured: query.featured === undefined ? undefined : query.featured === 'true',
      customisable: query.customisable === undefined ? undefined : query.customisable === 'true',
      availability: query.availability,
      q: query.q,
      sort: query.sort,
      page: query.page,
      pageSize: query.pageSize,
    });
  }

  @Get(':slug')
  async bySlug(@Param('slug') slug: string) {
    if (!SLUG_RE.test(slug)) throw new BadRequestException('Invalid model slug');
    const model = await this.repo.getModelBySlug(slug);
    if (!model) throw new NotFoundException('Sofa model not found');
    return { data: model };
  }
}

@Module({ controllers: [ProductsController] })
export class ProductsModule {}
