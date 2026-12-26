import { Controller, Get, Inject, Module, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { IsIn, IsOptional } from 'class-validator';
import { DATA_REPOSITORY, type DataRepository } from '../supabase/repository.interface';

class TestimonialsQueryDto {
  @IsOptional()
  @IsIn(['true', 'false'])
  featured?: 'true' | 'false';
}

@ApiTags('testimonials')
@Controller('v1/testimonials')
class TestimonialsController {
  constructor(@Inject(DATA_REPOSITORY) private readonly repo: DataRepository) {}

  @Get()
  async list(@Query() query: TestimonialsQueryDto) {
    const data = await this.repo.listTestimonials(query.featured === 'true');
    return { data };
  }
}

@Module({ controllers: [TestimonialsController] })
export class TestimonialsModule {}
