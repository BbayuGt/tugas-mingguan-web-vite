import { PartialType } from '@nestjs/mapped-types';
import { CreateMessageDto } from './create-message.dto';

/**
 * DTO untuk memperbarui sebagian field pesan yang sudah ada.
 */
export class UpdateMessageDto extends PartialType(CreateMessageDto) {}
