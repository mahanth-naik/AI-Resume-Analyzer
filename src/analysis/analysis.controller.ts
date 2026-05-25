import { Body, Controller, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../common/jwt-auth.guard';
import { AnalysisService } from './analysis.service';
import { AnalysisDto } from './dto/analysis.dto';

@Controller('analysis')
export class AnalysisController {
  constructor(private readonly analysisService: AnalysisService) {}

  @UseGuards(JwtAuthGuard)
  @Post('run')
  async run(@Req() req: any, @Body() analysisDto: AnalysisDto) {
    const user = req.user;
    return this.analysisService.runAnalysis(user, analysisDto);
  }

  @UseGuards(JwtAuthGuard)
  @Get('history')
  async history(@Req() req: any) {
    return this.analysisService.getHistory(req.user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  async getById(@Req() req: any, @Param('id') id: string) {
    return this.analysisService.findById(req.user.id, Number(id));
  }
}
