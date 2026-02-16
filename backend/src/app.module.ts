import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { ElectionsModule } from './elections/elections.module';
import { UserModule } from './user/user.module';
import { VotersModule } from './voters/voters.module';
import { CandidatesModule } from './candidates/candidates.module';
import { VotesModule } from './votes/votes.module';

@Module({
  imports: [PrismaModule, ElectionsModule, UserModule, VotersModule, CandidatesModule, VotesModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
