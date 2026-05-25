import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AnalysisController } from './analysis.controller';
import { AnalysisService } from './analysis.service';
import { Analysis } from './analysis.entity';
import { Resume } from '../resume/resume.entity';
import { User } from '../users/user.entity';
import { ResumeModule } from '../resume/resume.module';

@Module({
  imports: [TypeOrmModule.forFeature([Analysis, Resume, User]), ResumeModule],
  controllers: [AnalysisController],
  providers: [AnalysisService],
})
export class AnalysisModule {}
