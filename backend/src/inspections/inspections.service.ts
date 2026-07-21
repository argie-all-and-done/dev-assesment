import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Inspection } from './entities/inspection';
import { InspectionDto } from './dto/inspection.dto';
import { CreateInspectionDto } from './dto/create-inspection.dto';
import { CompleteInspectionDto } from './dto/complete-inspection.dto';
import { GetInspectionsRequestDto } from './dto/get-inspections.request.dto';
import { UserRole } from 'src/users/user.entity';

type AuthUser = { id: number; role: UserRole; email: string; name: string };

@Injectable()
export class InspectionsService {
  constructor(
    @InjectRepository(Inspection)
    private readonly inspections: Repository<Inspection>,
  ) {}

  async getAllInspections(query: GetInspectionsRequestDto, user: AuthUser): Promise<InspectionDto[]> {
    const where: { status?: boolean; userId?: number } = {};

    if (query.status !== undefined) {
      where.status = query.status;
    }

    if (user.role === UserRole.Inspector) {
      where.userId = user.id;
    }

    const rows = await this.inspections.find({
      where,
      relations: ['location', 'user'],
      order: { id: 'DESC' },
    });

    return rows.map((row) => this.toDto(row));
  }

  async createInspection(input: CreateInspectionDto): Promise<InspectionDto> {
    const inspection = this.inspections.create({
      locationId: input.locationId,
      status: false,
    });
    const saved = await this.inspections.save(inspection);
    const full = await this.inspections.findOne({
      where: { id: saved.id },
      relations: ['location', 'user'],
    });
    return this.toDto(full!);
  }

  async assignInspection(inspectionId: number, userId: number): Promise<InspectionDto> {
    const inspection = await this.inspections.findOne({
      where: { id: inspectionId },
      relations: ['location', 'user'],
    });

    if (!inspection) {
      throw new NotFoundException('Inspection not found');
    }

    if (inspection.status) {
      throw new BadRequestException('Only Yet to Start inspections can be assigned');
    }

    inspection.userId = userId;
    await this.inspections.save(inspection);

    const full = await this.inspections.findOne({
      where: { id: inspectionId },
      relations: ['location', 'user'],
    });
    return this.toDto(full!);
  }

  async completeInspection(inspectionId: number, input: CompleteInspectionDto, user: AuthUser): Promise<InspectionDto> {
    const inspection = await this.inspections.findOne({
      where: { id: inspectionId },
      relations: ['location', 'user'],
    });

    if (!inspection) {
      throw new NotFoundException('Inspection not found');
    }

    if (inspection.userId !== user.id) {
      throw new ForbiddenException('You can only complete inspections assigned to you');
    }

    if (inspection.status) {
      throw new BadRequestException('Inspection is already completed');
    }

    inspection.locationId = input.locationId;
    inspection.startDate = new Date(input.startDate);
    inspection.durationMinutes = input.durationMinutes;
    inspection.passed = input.passed;
    inspection.comments = input.comments ?? null;
    inspection.status = true;

    await this.inspections.save(inspection);

    const full = await this.inspections.findOne({
      where: { id: inspectionId },
      relations: ['location', 'user'],
    });
    return this.toDto(full!);
  }

  private toDto(row: Inspection): InspectionDto {
    return {
      id: row.id,
      locationId: row.locationId,
      locationName: row.location?.name,
      userId: row.userId ?? null,
      inspectorName: row.user?.name ?? null,
      status: row.status,
      startDate: row.startDate ?? null,
      durationMinutes: row.durationMinutes ?? null,
      passed: row.passed ?? null,
      comments: row.comments ?? null,
    };
  }
}
