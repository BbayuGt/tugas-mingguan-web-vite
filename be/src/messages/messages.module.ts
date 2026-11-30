import { Module } from '@nestjs/common';
import { MessagesService } from './messages.service';
import { MessagesController } from './messages.controller';
import { StatsController } from './stats.controller';

@Module({
  controllers: [MessagesController, StatsController],
  providers: [MessagesService],
})
export class MessagesModule {}
