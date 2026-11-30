import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { MessagesService } from './messages.service';

/**
 * Controller statistik pesan ("The Shore") menggunakan query agregasi Prisma.
 */
@Controller('stats')
@UseGuards(JwtAuthGuard)
export class StatsController {
  constructor(private readonly messagesService: MessagesService) {}

  @Get()
  getStats() {
    return this.messagesService.getStats();
  }
}
