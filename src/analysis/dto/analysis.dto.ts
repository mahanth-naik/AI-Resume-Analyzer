import { IsInt, IsNotEmpty, IsString, Min } from 'class-validator';

export class AnalysisDto {
  @IsInt()
  @Min(1)
  resumeId: number;

  @IsNotEmpty()
  @IsString()
  jobDescription: string;
}
