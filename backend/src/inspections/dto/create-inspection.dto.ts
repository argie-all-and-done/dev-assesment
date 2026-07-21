import { IsInt } from 'class-validator';

export class CreateInspectionDto {
  @IsInt()
  locationId: number;
}
