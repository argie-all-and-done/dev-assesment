import { Inspection } from 'src/inspections/entities/inspection';
import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class Location {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  name: string;

  @OneToMany(() => Inspection, (inspection) => inspection.location, {
    cascade: true,
  })
  inspections!: Inspection[];
}
