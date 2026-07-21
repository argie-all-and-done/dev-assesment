import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { LocationsModule } from './locations/locations.module';
import { User } from './users/user.entity';
import { Location } from './locations/location.entity';
import { SeedService } from './seed.service';
import { InspectionsModule } from './inspections/inspections.module';
import { Inspection } from './inspections/entities/inspection';
import { dataSourceOptions } from './database/data-source';
import { ManagersModule } from './managers/managers.module';

@Module({
  imports: [
    TypeOrmModule.forRoot(dataSourceOptions),
    TypeOrmModule.forFeature([User, Location, Inspection]),
    AuthModule,
    UsersModule,
    LocationsModule,
    InspectionsModule,
    ManagersModule,
  ],
  providers: [SeedService],
})
export class AppModule { }
