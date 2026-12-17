import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AiService } from './ai.service';
import { SuggestModerationDto } from './dto/suggest-moderation.dto';

@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('suggest-moderation')
  @UseGuards(JwtAuthGuard)
  suggestModeration(@Body() dto: SuggestModerationDto) {
    return this.aiService.suggestModeration(dto.message);
  }
}
