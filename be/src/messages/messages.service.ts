import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type { Message as PrismaMessage } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMessageDto } from './dto/create-message.dto';
import { UpdateMessageDto } from './dto/update-message.dto';
import {
  MESSAGE_STATES,
  Message,
  type MessageState,
} from './entities/message.entity';

/**
 * Service pengelola CRUD data pesan botol ("The Shore") menggunakan Prisma ORM & PostgreSQL.
 */
@Injectable()
export class MessagesService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Membuat pesan baru dan menyimpannya secara permanen ke PostgreSQL.
   */
  async create(createMessageDto: CreateMessageDto): Promise<Message> {
    const normalizedMessage = await this.validateAndNormalizeMessage(
      createMessageDto.message,
    );

    const created = await this.prisma.message.create({
      data: {
        source: createMessageDto.source?.trim() || '127.0.0.1',
        message: normalizedMessage,
        state: createMessageDto.state ?? 'Waiting for approval',
        isAnonymous: createMessageDto.isAnonymous ?? true,
        ...(createMessageDto.createdAt !== undefined
          ? { createdAt: new Date(createMessageDto.createdAt) }
          : {}),
      },
    });

    return this.toEntity(created);
  }

  /**
   * Mengambil seluruh pesan, atau memfilter berdasarkan state moderasi jika diberikan.
   */
  async findAll(state?: string): Promise<Message[]> {
    if (state !== undefined && !MESSAGE_STATES.includes(state as MessageState)) {
      throw new BadRequestException(
        'Filter state tidak valid. Gunakan: Waiting for approval, Approved, atau Rejected',
      );
    }

    const records = await this.prisma.message.findMany({
      where: state !== undefined ? { state } : undefined,
      orderBy: { id: 'asc' },
    });

    return records.map((record) => this.toEntity(record));
  }

  /**
   * Mengambil satu pesan berdasarkan ID.
   */
  async findOne(id: number): Promise<Message> {
    const record = await this.findRecordOrThrow(id);
    return this.toEntity(record);
  }

  /**
   * Memperbarui sebagian data pesan berdasarkan ID.
   */
  async update(
    id: number,
    updateMessageDto: UpdateMessageDto,
  ): Promise<Message> {
    const existing = await this.findRecordOrThrow(id);

    const updatedMessageText =
      updateMessageDto.message !== undefined
        ? await this.validateAndNormalizeMessage(updateMessageDto.message, id)
        : existing.message;

    const updated = await this.prisma.message.update({
      where: { id },
      data: {
        source:
          updateMessageDto.source !== undefined
            ? updateMessageDto.source.trim() || existing.source
            : existing.source,
        message: updatedMessageText,
        state: updateMessageDto.state ?? existing.state,
        isAnonymous: updateMessageDto.isAnonymous ?? existing.isAnonymous,
        createdAt:
          updateMessageDto.createdAt !== undefined
            ? new Date(updateMessageDto.createdAt)
            : existing.createdAt,
      },
    });

    return this.toEntity(updated);
  }

  /**
   * Menghapus pesan berdasarkan ID.
   */
  async remove(id: number): Promise<{ message: string; deleted: Message }> {
    await this.findRecordOrThrow(id);
    const deleted = await this.prisma.message.delete({ where: { id } });
    return {
      message: `Pesan dengan id ${id} berhasil dihapus`,
      deleted: this.toEntity(deleted),
    };
  }

  /**
   * Mengambil statistik jumlah pesan secara keseluruhan dan per state moderasi.
   */
  async getStats(): Promise<{
    total: number;
    anonymous: number;
    nonAnonymous: number;
    byState: Record<MessageState, number>;
  }> {
    const [total, anonymous, grouped] = await Promise.all([
      this.prisma.message.count(),
      this.prisma.message.count({ where: { isAnonymous: true } }),
      this.prisma.message.groupBy({
        by: ['state'],
        _count: { _all: true },
      }),
    ]);

    const byState: Record<MessageState, number> = {
      'Waiting for approval': 0,
      Approved: 0,
      Rejected: 0,
    };

    for (const item of grouped) {
      if (MESSAGE_STATES.includes(item.state as MessageState)) {
        byState[item.state as MessageState] = item._count._all;
      }
    }

    return {
      total,
      anonymous,
      nonAnonymous: total - anonymous,
      byState,
    };
  }

  private async findRecordOrThrow(id: number): Promise<PrismaMessage> {
    const record = await this.prisma.message.findUnique({ where: { id } });
    if (!record) {
      throw new NotFoundException(`Pesan dengan id ${id} tidak ditemukan`);
    }
    return record;
  }

  private async validateAndNormalizeMessage(
    rawMessage: string,
    excludeId?: number,
  ): Promise<string> {
    const trimmed = rawMessage.trim();
    if (trimmed.length < 3) {
      throw new BadRequestException(
        'Pesan tidak boleh hanya berisi spasi dan minimal 3 karakter',
      );
    }

    const duplicate = await this.prisma.message.findFirst({
      where: {
        ...(excludeId !== undefined ? { id: { not: excludeId } } : {}),
        message: { equals: trimmed, mode: 'insensitive' },
      },
      select: { id: true },
    });

    if (duplicate) {
      throw new ConflictException(
        excludeId === undefined
          ? 'Pesan yang sama sudah pernah dikirim ke pantai'
          : 'Pesan yang sama sudah ada di daftar',
      );
    }

    return trimmed;
  }

  private toEntity(record: PrismaMessage): Message {
    return {
      id: record.id,
      source: record.source,
      message: record.message,
      state: record.state as MessageState,
      isAnonymous: record.isAnonymous,
      createdAt: record.createdAt.toISOString(),
    };
  }
}
