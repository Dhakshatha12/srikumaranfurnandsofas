import { Controller, Get, Inject, Module, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '../../guards/auth.guard';
import { Roles, RolesGuard } from '../../guards/roles.guard';
import { DATA_REPOSITORY, type DataRepository } from '../supabase/repository.interface';

@ApiTags('admin')
@ApiBearerAuth()
@UseGuards(AuthGuard, RolesGuard)
@Roles('admin', 'super_admin')
@Controller('v1/admin/users')
class UsersController {
  constructor(@Inject(DATA_REPOSITORY) private readonly repo: DataRepository) {}

  @Get()
  async list() {
    const data = await this.repo.listUsers();
    return { data };
  }
}

@Module({ controllers: [UsersController] })
export class UsersModule {}
