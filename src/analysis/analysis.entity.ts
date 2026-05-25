import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Resume } from '../resume/resume.entity';
import { User } from '../users/user.entity';

@Entity()
export class Analysis {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => User, (user) => user.analyses, { onDelete: 'CASCADE' })
  user: User;

  @ManyToOne(() => Resume, { eager: true, onDelete: 'SET NULL' })
  @JoinColumn()
  resume: Resume;

  @Column('int')
  atsScore: number;

  @Column('simple-array')
  matchedSkills: string[];

  @Column('simple-array')
  missingSkills: string[];

  @Column('text')
  suggestions: string;

  @CreateDateColumn()
  createdAt: Date;
}
