import { Controller, Get, Inject, Module, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import type { AvailabilityStatus } from '../../common/interfaces/api.interfaces';
import { DATA_REPOSITORY, type DataRepository } from '../supabase/repository.interface';

@ApiTags('materials')
@Controller('v1/materials')
class MaterialsController {
  constructor(@Inject(DATA_REPOSITORY) private readonly repo: DataRepository) {}

  @Get()
  async list(
    @Query('availability') availability?: string,
    @Query('type') type?: string,
  ) {
    const validAvail: AvailabilityStatus | undefined =
      availability === 'available' || availability === 'enquiry_only' || availability === 'unavailable'
        ? availability
        : undefined;
    const data = await this.repo.listMaterials(validAvail, type);
    return { data };
  }
}

@Module({ controllers: [MaterialsController] })
export class MaterialsModule {}
