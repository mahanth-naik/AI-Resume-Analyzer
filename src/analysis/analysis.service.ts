import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as fs from 'fs/promises';
import * as path from 'path';
import * as pdfParse from 'pdf-parse';
import { Analysis } from './analysis.entity';
import { ResumeService } from '../resume/resume.service';
import { User } from '../users/user.entity';
import { AnalysisDto } from './dto/analysis.dto';
import {
  extractSkillsFromText,
  calculateAtsScore,
  SKILLS_DB as SKILLS_DB_UTIL,
} from './skills.util';

@Injectable()
export class AnalysisService {
  constructor(
    @InjectRepository(Analysis)
    private readonly analysisRepository: Repository<Analysis>,
    private readonly resumeService: ResumeService,
  ) {}

  private extractSkills(text: string) {
    return extractSkillsFromText(text);
  }

  private buildSuggestions(missingSkills: string[]) {
    const suggestions = [
      'Add missing skills to your resume in a dedicated skills section.',
      'Use keywords from the job description directly in your resume text.',
      'Highlight relevant tools and technologies with real project examples.',
    ];
    if (missingSkills.length > 0) {
      suggestions.push(
        `Focus on the following missing keywords: ${missingSkills.slice(0, 5).join(', ')}.`,
      );
    }
    return suggestions.join(' ');
  }

  private calculateScore(resumeSkills: string[], jobSkills: string[]) {
    return calculateAtsScore(resumeSkills, jobSkills);
  }

  async runAnalysis(user: User, analysisDto: AnalysisDto) {
    const resume = await this.resumeService.findById(analysisDto.resumeId);
    if (!resume) {
      throw new NotFoundException('Resume not found');
    }
    const filePath = path.join(process.cwd(), process.env.UPLOAD_DIR || 'uploads', resume.filename);
    const fileBuffer = await fs.readFile(filePath);
    const data = await pdfParse(fileBuffer);
    const resumeText = data.text || '';
    const jobText = analysisDto.jobDescription || '';

    const resumeSkills = this.extractSkills(resumeText);
    const jobSkills = this.extractSkills(jobText);
    const matchedSkills = resumeSkills.filter((skill) => jobSkills.includes(skill));
    const missingSkills = jobSkills.filter((skill) => !resumeSkills.includes(skill));
    const atsScore = this.calculateScore(resumeSkills, jobSkills);
    const suggestions = this.buildSuggestions(missingSkills);

    const analysis = this.analysisRepository.create({
      user,
      resume,
      atsScore,
      matchedSkills,
      missingSkills,
      suggestions,
    });

    return this.analysisRepository.save(analysis);
  }

  async getHistory(userId: number) {
    return this.analysisRepository.find({
      where: { user: { id: userId } },
      relations: ['resume'],
      order: { createdAt: 'DESC' },
    });
  }

  async findById(userId: number, id: number) {
    const analysis = await this.analysisRepository.findOne({
      where: { id, user: { id: userId } },
      relations: ['resume'],
    });
    if (!analysis) {
      throw new NotFoundException('Analysis not found');
    }
    return analysis;
  }
}
