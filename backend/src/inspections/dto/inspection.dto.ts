export class InspectionDto {
  id: number;
  locationId: number;
  locationName?: string;
  userId?: number | null;
  inspectorName?: string | null;
  status: boolean;
  startDate?: Date | null;
  durationMinutes?: number | null;
  passed?: boolean | null;
  comments?: string | null;
}
