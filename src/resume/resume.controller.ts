import { Controller, FileTypeValidator, MaxFileSizeValidator, Post, Req, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { existsSync, mkdirSync } from 'fs';
import { join } from 'path';
import { JwtAuthGuard } from '../common/jwt-auth.guard';
import { ResumeService } from './resume.service';

@Controller('resume')
export class ResumeController {
  constructor(private readonly resumeService: ResumeService) {}

  @UseGuards(JwtAuthGuard)
  @Post('upload')
  @UseInterceptors(
    FileInterceptor('resume', {
      storage: diskStorage({
        destination: (req, file, cb) => {
          const uploadPath = process.env.UPLOAD_DIR || 'uploads';
          if (!existsSync(uploadPath)) {
            mkdirSync(uploadPath, { recursive: true });
          }
          cb(null, uploadPath);
        },
        filename: (req, file, cb) => {
          const timestamp = Date.now();
          const safeName = file.originalname.replace(/[^a-zA-Z0-9.\-]/g, '_');
          cb(null, `${timestamp}-${safeName}`);
        },
      }),
      fileFilter: (req, file, cb) => {
        cb(null, file.mimetype === 'application/pdf');
      },
      limits: {
        fileSize: 5 * 1024 * 1024,
      },
    }),
  )
  async uploadResume(@UploadedFile() file: Express.Multer.File, @Req() req: any) {
    const userId = req.user.id;
    const resume = await this.resumeService.saveResume(userId, file.filename);
    return {
      message: 'Resume uploaded successfully',
      resume,
    };
  }
}
