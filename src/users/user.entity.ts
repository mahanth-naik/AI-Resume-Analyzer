import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Analysis } from '../analysis/analysis.entity';
import { Resume } from '../resume/resume.entity';

@Entity()
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ unique: true })
  email: string;

  @Column()
  password: string;

  @OneToMany(() => Resume, (resume) => resume.user)
  resumes: Resume[];

  @OneToMany(() => Analysis, (analysis) => analysis.user)
  analyses: Analysis[];
}
