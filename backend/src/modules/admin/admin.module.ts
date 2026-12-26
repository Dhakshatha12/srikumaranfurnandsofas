import {
  BadRequestException,
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Module,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import {
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { randomUUID } from 'node:crypto';
import { PaginationQueryDto } from '../../common/dto/pagination.dto';
import type { EnquiryStatus, StorageBucketName } from '../../common/interfaces/api.interfaces';
import { sanitizeMultiLine } from '../../common/utils/whatsapp.util';
import type { BackendEnv } from '../../config/env';
import { AuthGuard, type AuthenticatedRequest } from '../../guards/auth.guard';
import { Roles, RolesGuard } from '../../guards/roles.guard';
import { BACKEND_ENV, DATA_REPOSITORY, type DataRepository } from '../supabase/repository.interface';

const BUCKET_RULES: Record<StorageBucketName, { extensions: string[]; mimes: string[]; maxBytes: number }> = {
  'product-images': {
    extensions: ['.jpg', '.jpeg', '.png', '.webp', '.avif'],
    mimes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'],
    maxBytes: 15_728_640,
  },
  'material-textures': {
    extensions: ['.jpg', '.jpeg', '.png', '.webp', '.avif'],
    mimes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'],
    maxBytes: 15_728_640,
  },
  'customer-projects': {
    extensions: ['.jpg', '.jpeg', '.png', '.webp', '.avif'],
    mimes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'],
    maxBytes: 15_728_640,
  },
  'sofa-3d-models': {
    extensions: ['.glb'],
    mimes: ['model/gltf-binary', 'application/octet-stream'],
    maxBytes: 52_428_800,
  },
  'brand-assets': {
    extensions: ['.png', '.webp', '.jpg', '.jpeg', '.avif'],
    mimes: ['image/png', 'image/webp', 'image/jpeg', 'image/avif'],
    maxBytes: 5_242_880,
  },
};

class CreateCategoryDto {
  @IsString()
  @MinLength(1)
  @MaxLength(120)
  name!: string;

  @IsString()
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  slug!: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  description?: string;

  @IsOptional()
  @IsIn(['available', 'enquiry_only', 'unavailable'])
  availabilityStatus?: 'available' | 'enquiry_only' | 'unavailable';

  @IsOptional()
  @IsIn(['draft', 'published', 'archived'])
  status?: 'draft' | 'published' | 'archived';

  @IsOptional()
  @IsBoolean()
  isFeatured?: boolean;

  @IsOptional()
  @IsInt()
  @Min(0)
  sortOrder?: number;
}

class CreateTestimonialDto {
  @IsString()
  @MinLength(5)
  @MaxLength(2000)
  quote!: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  customerDisplayName?: string;

  @IsBoolean()
  verifiedConsent!: boolean;

  @IsOptional()
  @IsIn(['draft', 'published', 'archived'])
  status?: 'draft' | 'published' | 'archived';

  @IsOptional()
  @IsBoolean()
  isFeatured?: boolean;
}

class UpdateEnquiryDto {
  @IsOptional()
  @IsIn(['new', 'contacted', 'in_progress', 'closed', 'spam'])
  enquiryStatus?: EnquiryStatus;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  adminNotes?: string;
}

class PlanUploadDto {
  @IsIn(['product-images', 'material-textures', 'customer-projects', 'sofa-3d-models', 'brand-assets'])
  bucket!: StorageBucketName;

  @IsString()
  @Matches(/^[a-z0-9-]+$/i)
  entityId!: string;

  @IsString()
  @MaxLength(200)
  filename!: string;

  @IsString()
  mimeType!: string;

  @IsInt()
  @Min(1)
  @Max(52_428_800)
  fileSizeBytes!: number;
}

class EnquiryListQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsIn(['new', 'contacted', 'in_progress', 'closed', 'spam'])
  status?: EnquiryStatus;
}

@ApiTags('admin')
@ApiBearerAuth()
@UseGuards(AuthGuard, RolesGuard)
@Roles('admin', 'super_admin')
@Controller('v1/admin')
class AdminController {
  constructor(
    @Inject(DATA_REPOSITORY) private readonly repo: DataRepository,
    @Inject(BACKEND_ENV) private readonly env: BackendEnv,
  ) {}

  @Post('categories')
  async createCategory(@Body() dto: CreateCategoryDto, @Req() req: AuthenticatedRequest) {
    const data = await this.repo.createCategory({ ...dto, actorId: req.user!.userId });
    return { data };
  }

  @Post('testimonials')
  async createTestimonial(@Body() dto: CreateTestimonialDto, @Req() req: AuthenticatedRequest) {
    const status = dto.status ?? 'draft';
    if (status === 'published' && !dto.verifiedConsent) {
      throw new BadRequestException('Cannot publish a testimonial without verified customer consent');
    }
    const data = await this.repo.createTestimonial({
      quote: dto.quote.trim(),
      customerDisplayName: dto.customerDisplayName?.trim(),
      verifiedConsent: dto.verifiedConsent,
      status,
      isFeatured: dto.isFeatured,
      actorId: req.user!.userId,
    });
    return { data };
  }

  @Get('enquiries')
  listEnquiries(@Query() query: EnquiryListQueryDto) {
    return this.repo.listEnquiries(query.page, query.pageSize, query.status);
  }

  @Patch('enquiries/:id')
  async updateEnquiry(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateEnquiryDto,
  ) {
    const updated = await this.repo.updateEnquiry(id, {
      enquiryStatus: dto.enquiryStatus,
      adminNotes: dto.adminNotes === undefined ? undefined : sanitizeMultiLine(dto.adminNotes, 2000),
    });
    if (!updated) throw new NotFoundException('Enquiry not found');
    return { data: updated };
  }

  @Post('uploads/plan')
  @HttpCode(HttpStatus.OK)
  planUpload(@Body() dto: PlanUploadDto) {
    const rules = BUCKET_RULES[dto.bucket];
    if (
      dto.filename.includes('..') ||
      dto.filename.includes('/') ||
      dto.filename.includes('\\') ||
      /[\u0000-\u001f\u007f]/.test(dto.filename)
    ) {
      throw new BadRequestException('Unsafe filename');
    }
    const lower = dto.filename.toLowerCase();
    const ext = lower.includes('.') ? lower.slice(lower.lastIndexOf('.')) : '';
    if (!rules.extensions.includes(ext)) {
      throw new BadRequestException(`Allowed extensions for ${dto.bucket}: ${rules.extensions.join(', ')}`);
    }
    if (!rules.mimes.includes(dto.mimeType.toLowerCase())) {
      throw new BadRequestException(`Allowed MIME types for ${dto.bucket}: ${rules.mimes.join(', ')}`);
    }
    if (dto.fileSizeBytes > rules.maxBytes) {
      throw new BadRequestException(`File exceeds maximum size of ${rules.maxBytes} bytes`);
    }

    const folder =
      dto.bucket === 'sofa-3d-models'
        ? 'models'
        : dto.bucket === 'brand-assets'
          ? 'approved'
          : 'optimized';

    return {
      data: {
        bucket: dto.bucket,
        objectPath: `${folder}/${dto.entityId}/${randomUUID()}${ext}`,
        expiresInSeconds: 300,
        liveSigningEnabled: this.env.dataSource === 'supabase',
      },
    };
  }
}

@Module({ controllers: [AdminController] })
export class AdminModule {}
