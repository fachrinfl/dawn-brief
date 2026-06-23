import { IsObject, IsOptional, IsString, Matches } from 'class-validator';
import type { RawFreetextPayload, RawJsonPayload } from '@dawn-brief/shared';

export class IngestDto {
  @IsOptional()
  @IsObject()
  json?: RawJsonPayload;

  @IsOptional()
  @IsObject()
  freetext?: RawFreetextPayload;
}

export class GenerateDto {
  @IsOptional()
  @IsString()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'shiftDate must be YYYY-MM-DD' })
  shiftDate?: string;
}
