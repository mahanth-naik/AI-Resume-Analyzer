import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Resume } from './resume.entity';
import { User } from '../users/user.entity';

@Injectable()
export class ResumeService {
  constructor(
    @InjectRepository(Resume)
    private readonly resumeRepository: Repository<Resume>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async saveResume(userId: number, filename: string): Promise<Resume> {
    const owner = await this.userRepository.findOne({ where: { id: userId } });
    if (!owner) {
      throw new NotFoundException('User not found');
    }
    const resume = this.resumeRepository.create({
      filename,
      user: owner,
    });
    return this.resumeRepository.save(resume);
  }

  async findById(id: number): Promise<Resume> {
    return this.resumeRepository.findOne({ where: { id } });
  }

  async findByUserId(userId: number): Promise<Resume[]> {
    return this.resumeRepository.find({ where: { user: { id: userId } } });
  }
}
