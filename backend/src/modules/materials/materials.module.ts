import { Controller, Get, Inject, Module, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import type { AvailabilityStatus } from '../../common/interfaces/api.interfaces';
import { DATA_REPOSITORY, type DataRepository } from '../supabase/repository.interface';

class MaterialsQueryDto {
  @IsOptional()
  @IsIn(['available', 'enquiry_only', 'unavailable'])
  availability?: AvailabilityStatus;

  @IsOptional()
  @IsString()
  @MaxLength(64)
  type?: string;
}

@ApiTags('materials')
@Controller('v1/materials')
class MaterialsController {
  constructor(@Inject(DATA_REPOSITORY) private readonly repo: DataRepository) {}

  @Get()
  async list(@Query() query: MaterialsQueryDto) {
    const data = await this.repo.listMaterials(query.availability, query.type);
    return { data };
  }
}

@Module({ controllers: [MaterialsController] })
export class MaterialsModule {}
