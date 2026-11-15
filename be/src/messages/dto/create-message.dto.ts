import {
  IsBoolean,
  IsDateString,
  IsIn,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { MESSAGE_STATES, type MessageState } from '../entities/message.entity';

/**
 * DTO untuk membuat pesan botol baru ke pantai.
 */
export class CreateMessageDto {
  @IsString({ message: 'Pesan harus berupa teks' })
  @MinLength(3, { message: 'Pesan minimal terdiri dari 3 karakter' })
  @MaxLength(500, { message: 'Pesan maksimal terdiri dari 500 karakter' })
  message: string;

  @IsOptional()
  @IsString({ message: 'Source harus berupa teks' })
  source?: string;

  @IsOptional()
  @IsIn(MESSAGE_STATES, {
    message:
      'State harus salah satu dari: Waiting for approval, Approved, Rejected',
  })
  state?: MessageState;

  @IsOptional()
  @IsBoolean({ message: 'isAnonymous harus berupa boolean' })
  isAnonymous?: boolean;

  @IsOptional()
  @IsDateString(
    {},
    { message: 'createdAt harus berupa format tanggal ISO 8601 yang valid' },
  )
  createdAt?: string;
}
