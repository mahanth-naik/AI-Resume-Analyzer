import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ServeStaticModule } from '@nestjs/serve-static';
import { TypeOrmModule } from '@nestjs/typeorm';
import { join } from 'path';
import { AnalysisModule } from './analysis/analysis.module';
import { AuthModule } from './auth/auth.module';
import { ResumeModule } from './resume/resume.module';
import { UsersModule } from './users/users.module';
import { User } from './users/user.entity';
import { Resume } from './resume/resume.entity';
import { Analysis } from './analysis/analysis.entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', 'public'),
      exclude: ['/auth*', '/resume*', '/analysis*'],
    }),
    TypeOrmModule.forRoot({
      type: 'sqlite',
      database: process.env.DB_PATH || 'database.sqlite',
      entities: [User, Resume, Analysis],
      synchronize: true,
    }),
    UsersModule,
    AuthModule,
    ResumeModule,
    AnalysisModule,
  ],
})
export class AppModule {}
