import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateMessageDto } from './dto/create-message.dto';
import { UpdateMessageDto } from './dto/update-message.dto';
import {
  MESSAGE_STATES,
  Message,
  type MessageState,
} from './entities/message.entity';

/**
 * Service pengelola CRUD data pesan botol ("The Shore") di memori.
 */
@Injectable()
export class MessagesService {
  private messages: Message[] = [
    {
      id: 1,
      source: '192.168.1.1',
      message: 'Halo dari tepi pantai! Semoga harimu menyenangkan.',
      state: 'Approved',
      isAnonymous: true,
      createdAt: '2026-12-01T08:00:00.000Z',
    },
    {
      id: 2,
      source: '192.168.1.69',
      message: 'Mencari teman ngobrol tentang musik indie.',
      state: 'Waiting for approval',
      isAnonymous: true,
      createdAt: '2026-12-02T10:30:00.000Z',
    },
    {
      id: 3,
      source: '192.168.1.67',
      message: 'Spam test 12345',
      state: 'Rejected',
      isAnonymous: false,
      createdAt: '2026-12-03T14:15:00.000Z',
    },
  ];

  private nextId = 4;

  /**
   * Membuat pesan baru dan menyimpannya ke dalam array di memori.
   */
  create(createMessageDto: CreateMessageDto): Message {
    const normalizedMessage = this.validateAndNormalizeMessage(
      createMessageDto.message,
    );

    const newMessage: Message = {
      id: this.nextId++,
      source: createMessageDto.source?.trim() || '127.0.0.1',
      message: normalizedMessage,
      state: createMessageDto.state ?? 'Waiting for approval',
      isAnonymous: createMessageDto.isAnonymous ?? true,
      createdAt: createMessageDto.createdAt ?? new Date().toISOString(),
    };

    this.messages.push(newMessage);
    return newMessage;
  }

  /**
   * Mengambil seluruh pesan, atau memfilter berdasarkan state moderasi jika diberikan.
   */
  findAll(state?: string): Message[] {
    if (state === undefined) {
      return this.messages;
    }

    if (!MESSAGE_STATES.includes(state as MessageState)) {
      throw new BadRequestException(
        'Filter state tidak valid. Gunakan: Waiting for approval, Approved, atau Rejected',
      );
    }

    return this.messages.filter((item) => item.state === state);
  }

  /**
   * Mengambil satu pesan berdasarkan ID.
   */
  findOne(id: number): Message {
    const index = this.findIndexOrThrow(id);
    return this.messages[index];
  }

  /**
   * Memperbarui sebagian data pesan berdasarkan ID.
   */
  update(id: number, updateMessageDto: UpdateMessageDto): Message {
    const index = this.findIndexOrThrow(id);
    const existing = this.messages[index];

    const updatedMessageText =
      updateMessageDto.message !== undefined
        ? this.validateAndNormalizeMessage(updateMessageDto.message, id)
        : existing.message;

    Object.assign(existing, {
      source:
        updateMessageDto.source !== undefined
          ? updateMessageDto.source.trim() || existing.source
          : existing.source,
      message: updatedMessageText,
      state: updateMessageDto.state ?? existing.state,
      isAnonymous: updateMessageDto.isAnonymous ?? existing.isAnonymous,
      createdAt: updateMessageDto.createdAt ?? existing.createdAt,
    });

    return existing;
  }

  /**
   * Menghapus pesan berdasarkan ID.
   */
  remove(id: number): { message: string; deleted: Message } {
    const index = this.findIndexOrThrow(id);
    const [deleted] = this.messages.splice(index, 1);
    return {
      message: `Pesan dengan id ${id} berhasil dihapus`,
      deleted,
    };
  }

  private findIndexOrThrow(id: number): number {
    const index = this.messages.findIndex((item) => item.id === id);
    if (index === -1) {
      throw new NotFoundException(`Pesan dengan id ${id} tidak ditemukan`);
    }
    return index;
  }

  private validateAndNormalizeMessage(
    rawMessage: string,
    excludeId?: number,
  ): string {
    const trimmed = rawMessage.trim();
    if (trimmed.length < 3) {
      throw new BadRequestException(
        'Pesan tidak boleh hanya berisi spasi dan minimal 3 karakter',
      );
    }

    const normalizedLower = trimmed.toLowerCase();
    const isDuplicate = this.messages.some(
      (item) =>
        item.id !== excludeId &&
        item.message.trim().toLowerCase() === normalizedLower,
    );
    if (isDuplicate) {
      throw new ConflictException(
        excludeId === undefined
          ? 'Pesan yang sama sudah pernah dikirim ke pantai'
          : 'Pesan yang sama sudah ada di daftar',
      );
    }

    return trimmed;
  }
}
