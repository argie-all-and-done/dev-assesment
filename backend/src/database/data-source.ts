import { Inspection } from "src/inspections/entities/inspection";
import { Location } from "src/locations/location.entity";
import { User } from "src/users/user.entity";
import { DataSourceOptions } from "typeorm";

export const dataSourceOptions: DataSourceOptions = {
    type: 'mysql',
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3307),
    username: process.env.DB_USER || 'assessment',
    password: process.env.DB_PASSWORD || 'assessment',
    database: process.env.DB_NAME || 'assessment',
    entities: [User, Location, Inspection],
    synchronize: true,
}