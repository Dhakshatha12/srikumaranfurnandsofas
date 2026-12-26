import { Controller, Get, Inject, Module, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { DATA_REPOSITORY, type DataRepository } from '../supabase/repository.interface';

@ApiTags('testimonials')
@Controller('v1/testimonials')
class TestimonialsController {
  constructor(@Inject(DATA_REPOSITORY) private readonly repo: DataRepository) {}

  @Get()
  async list(@Query('featured') featured?: string) {
    const data = await this.repo.listTestimonials(featured === 'true');
    return { data };
  }
}

@Module({ controllers: [TestimonialsController] })
export class TestimonialsModule {}
