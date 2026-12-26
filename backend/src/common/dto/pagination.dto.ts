import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, Max, Min } from 'class-validator';

export class PaginationQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(10000)
  page = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(48)
  pageSize = 12;
}

export class ModelListQueryDto extends PaginationQueryDto {
  @IsOptional()
  category?: string;

  @IsOptional()
  @IsIn(['true', 'false'])
  featured?: 'true' | 'false';

  @IsOptional()
  @IsIn(['true', 'false'])
  customisable?: 'true' | 'false';

  @IsOptional()
  @IsIn(['available', 'enquiry_only', 'unavailable'])
  availability?: 'available' | 'enquiry_only' | 'unavailable';

  @IsOptional()
  q?: string;

  @IsOptional()
  @IsIn(['sort_order', 'newest', 'name_asc'])
  sort: 'sort_order' | 'newest' | 'name_asc' = 'sort_order';
}
