import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Query, Req, UseGuards, ValidationPipe } from '@nestjs/common';
import { InspectionsService } from './inspections.service';
import { GetInspectionsRequestDto } from './dto/get-inspections.request.dto';
import { CreateInspectionDto } from './dto/create-inspection.dto';
import { AssignInspectionDto } from './dto/assign-inspection.dto';
import { CompleteInspectionDto } from './dto/complete-inspection.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { RolesGuard } from 'src/auth/roles.guard';
import { Roles } from 'src/auth/roles.decorator';
import { UserRole } from 'src/users/user.entity';

@Controller('inspections')
@UseGuards(JwtAuthGuard, RolesGuard)
export class InspectionsController {
  constructor(private readonly inspectionsService: InspectionsService) { }

  @Get()
  getAllInspections(
    @Query(new ValidationPipe({ transform: true })) query: GetInspectionsRequestDto,
    @Req() req: { user: { id: number; role: UserRole; email: string; name: string } },
  ) {
    return this.inspectionsService.getAllInspections(query, req.user);
  }

  @Post()
  @Roles(UserRole.Manager)
  createInspection(@Body() input: CreateInspectionDto) {
    return this.inspectionsService.createInspection(input);
  }

  @Patch(':id/assign')
  @Roles(UserRole.Manager)
  assignInspection(@Param('id', ParseIntPipe) id: number, @Body() input: AssignInspectionDto) {
    return this.inspectionsService.assignInspection(id, input.userId);
  }

  @Patch(':id/complete')
  @Roles(UserRole.Inspector)
  completeInspection(
    @Param('id', ParseIntPipe) id: number,
    @Body() input: CompleteInspectionDto,
    @Req() req: { user: { id: number; role: UserRole; email: string; name: string } },
  ) {
    return this.inspectionsService.completeInspection(id, input, req.user);
  }
}
