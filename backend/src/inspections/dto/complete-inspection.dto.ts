import { IsBoolean, IsDateString, IsInt, IsOptional, IsString, Min } from 'class-validator';

export class CompleteInspectionDto {
  @IsInt()
  locationId: number;

  @IsDateString()
  startDate: string;

  /** Duration in minutes. */
  @IsInt()
  @Min(1)
  durationMinutes: number;

  @IsBoolean()
  passed: boolean;

  @IsOptional()
  @IsString()
  comments?: string;
}
