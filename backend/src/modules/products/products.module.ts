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
import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination.dto';
import { DATA_REPOSITORY, type DataRepository } from '../supabase/repository.interface';

const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

class ProductListQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  @MaxLength(120)
  category?: string;

  @IsOptional()
  @IsIn(['true', 'false'])
  featured?: 'true' | 'false';

  @IsOptional()
  @IsIn(['true', 'false'])
  customizable?: 'true' | 'false';

  @IsOptional()
  @IsIn(['available', 'enquiry_only', 'unavailable'])
  availability?: 'available' | 'enquiry_only' | 'unavailable';

  @IsOptional()
  @IsString()
  @MaxLength(120)
  q?: string;

  @IsOptional()
  @IsIn(['sort_order', 'newest', 'name_asc'])
  sort: 'sort_order' | 'newest' | 'name_asc' = 'sort_order';
}

@ApiTags('products')
@Controller('v1/products')
class ProductsController {
  constructor(@Inject(DATA_REPOSITORY) private readonly repo: DataRepository) {}

  @Get()
  list(@Query() query: ProductListQueryDto) {
    return this.repo.listProducts({
      category: query.category,
      featured: query.featured === undefined ? undefined : query.featured === 'true',
      customizable: query.customizable === undefined ? undefined : query.customizable === 'true',
      availability: query.availability,
      q: query.q,
      sort: query.sort,
      page: query.page,
      pageSize: query.pageSize,
    });
  }

  @Get(':slug')
  async bySlug(@Param('slug') slug: string) {
    if (!SLUG_RE.test(slug)) throw new BadRequestException('Invalid product slug');
    const product = await this.repo.getProductBySlug(slug);
    if (!product) throw new NotFoundException('Product not found');
    return { data: product };
  }
}

@Module({ controllers: [ProductsController] })
export class ProductsModule {}
