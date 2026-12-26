import {
  BadRequestException,
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Inject,
  Module,
  Post,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { IsIn, IsOptional, IsString, IsUUID, Matches, MaxLength } from 'class-validator';
import type { CreateEnquiryResponse, EnquiryChannel } from '../../common/interfaces/api.interfaces';
import {
  buildCanonicalProductUrl,
  buildWhatsAppEnquiry,
  sanitizeMultiLine,
  sanitizeSingleLine,
} from '../../common/utils/whatsapp.util';
import type { BackendEnv } from '../../config/env';
import { BACKEND_ENV, DATA_REPOSITORY, type DataRepository } from '../supabase/repository.interface';

export class CreateEnquiryDto {
  @IsOptional()
  @IsUUID()
  productId?: string;

  @IsOptional()
  @IsUUID()
  materialId?: string;

  @IsOptional()
  @IsUUID()
  materialColorId?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  categoryName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  modelName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(64)
  referenceCode?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  materialName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  colorName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(400)
  configurationSummary?: string;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  @Matches(/^\/(?!\/)[^\\]*$/, { message: 'productPath must be a safe relative path starting with "/"' })
  productPath?: string;

  @IsOptional()
  @IsString()
  @MaxLength(160)
  customerName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(32)
  @Matches(/^[0-9+\-\s()]{7,32}$/, { message: 'customerPhone contains invalid characters' })
  customerPhone?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  customerMessage?: string;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  sourcePath?: string;

  @IsOptional()
  @IsIn(['whatsapp', 'manual'])
  enquiryChannel?: EnquiryChannel;
}

@ApiTags('enquiries')
@Controller('v1/enquiries')
class EnquiriesController {
  constructor(
    @Inject(DATA_REPOSITORY) private readonly repo: DataRepository,
    @Inject(BACKEND_ENV) private readonly env: BackendEnv,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  async submit(@Body() dto: CreateEnquiryDto): Promise<{ data: CreateEnquiryResponse }> {
    const hasContext =
      Boolean(dto.productId) ||
      Boolean(dto.modelName?.trim()) ||
      Boolean(dto.referenceCode?.trim()) ||
      Boolean(dto.categoryName?.trim()) ||
      Boolean(dto.customerMessage?.trim());

    if (!hasContext) {
      throw new BadRequestException('Provide a sofa reference or enquiry message');
    }

    let categoryName = dto.categoryName ?? null;
    let modelName = dto.modelName ?? null;
    let referenceCode = dto.referenceCode ?? null;
    let materialName = dto.materialName ?? null;
    let colorName = dto.colorName ?? null;

    if (dto.productId) {
      const prod = await this.repo.getProductLookupById(dto.productId);
      if (!prod) {
        throw new BadRequestException('Referenced product not found');
      }
      modelName = prod.name;
      referenceCode = prod.referenceCode;
      categoryName = prod.categoryName;
    }

    if (dto.materialId) {
      const mat = await this.repo.getMaterialLookupById(dto.materialId);
      if (!mat) {
        throw new BadRequestException('Referenced material not found');
      }
      materialName = mat.name;
    }

    if (dto.materialColorId) {
      const col = await this.repo.getColorLookupById(dto.materialColorId);
      if (!col) {
        throw new BadRequestException('Referenced material colour not found');
      }
      if (dto.materialId && col.materialId !== dto.materialId) {
        throw new BadRequestException('Selected colour does not belong to the selected material');
      }
      colorName = col.name;
    }

    const settings = await this.repo.getSiteSettings(['contact.whatsapp_number']);
    const dbPhone = typeof settings[0]?.value === 'string' ? settings[0].value : null;
    const businessNumber = this.env.whatsappBusinessNumber ?? dbPhone;
    const canonicalProductUrl = buildCanonicalProductUrl(this.env.publicSiteUrl, dto.productPath);

    const { whatsappUrl, previewMessage } = buildWhatsAppEnquiry(businessNumber, {
      categoryName,
      modelName,
      referenceCode,
      materialName,
      colourName: colorName,
      configurationSummary: dto.configurationSummary,
      canonicalProductUrl,
      customerMessage: dto.customerMessage,
    });

    const saved = await this.repo.createEnquiry({
      productId: dto.productId ?? null,
      materialId: dto.materialId ?? null,
      materialColorId: dto.materialColorId ?? null,
      referenceCode: sanitizeSingleLine(referenceCode, 64),
      categoryName: sanitizeSingleLine(categoryName, 120),
      modelName: sanitizeSingleLine(modelName, 160),
      materialName: sanitizeSingleLine(materialName, 120),
      colorName: sanitizeSingleLine(colorName, 120),
      configurationSummary: sanitizeSingleLine(dto.configurationSummary, 400),
      productUrl: canonicalProductUrl,
      customerName: sanitizeSingleLine(dto.customerName, 160),
      customerPhone: sanitizeSingleLine(dto.customerPhone, 32),
      customerMessage: sanitizeMultiLine(dto.customerMessage, 1000),
      enquiryChannel: dto.enquiryChannel ?? 'whatsapp',
      whatsappUrlGenerated: whatsappUrl !== null,
      sourcePath: sanitizeSingleLine(dto.sourcePath, 300),
    });

    return {
      data: {
        enquiryId: saved.id,
        whatsappUrl,
        previewMessage,
        canonicalProductUrl,
        status: saved.status,
      },
    };
  }
}

@Module({ controllers: [EnquiriesController] })
export class EnquiriesModule {}
