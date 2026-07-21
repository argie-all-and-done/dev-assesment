import { Location } from 'src/locations/location.entity';
import { User } from 'src/users/user.entity';
import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';

@Entity('inspections')
export class Inspection {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  locationId: number;

  @ManyToOne(() => Location, (location) => location.inspections, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'locationId' })
  location!: Location;

  @Column({ nullable: true })
  userId?: number | null;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'userId' })
  user?: User | null;

  @Column({ default: false })
  status!: boolean;

  @Column({ type: 'datetime', nullable: true })
  startDate?: Date | null;

  @Column({ type: 'int', nullable: true })
  durationMinutes?: number | null;

  @Column({ type: 'boolean', nullable: true })
  passed?: boolean | null;

  @Column({ type: 'text', nullable: true })
  comments?: string | null;
}
