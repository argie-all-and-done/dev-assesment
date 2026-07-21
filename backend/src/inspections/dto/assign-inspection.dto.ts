import { IsInt } from 'class-validator';

export class AssignInspectionDto {
  @IsInt()
  userId: number;
}
