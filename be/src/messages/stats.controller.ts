import { Controller, Get } from '@nestjs/common';
import { MessagesService } from './messages.service';

/**
 * Controller statistik pesan ("The Shore") menggunakan query agregasi Prisma.
 */
@Controller('stats')
export class StatsController {
  constructor(private readonly messagesService: MessagesService) {}

  @Get()
  getStats() {
    return this.messagesService.getStats();
  }
}
