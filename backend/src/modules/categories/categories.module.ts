import { Controller, Get, Inject, Module } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { DATA_REPOSITORY, type DataRepository } from '../supabase/repository.interface';

@ApiTags('categories')
@Controller('v1/categories')
class CategoriesController {
  constructor(@Inject(DATA_REPOSITORY) private readonly repo: DataRepository) {}

  @Get()
  async list() {
    const data = await this.repo.getCategories();
    return { data };
  }
}

@Module({ controllers: [CategoriesController] })
export class CategoriesModule {}
