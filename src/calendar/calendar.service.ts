import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { mapEvent } from './calendar.mapper';

const includeRelations = {
  type: true,
  createdBy: { select: { email: true } },
  participants: { include: { user: { select: { email: true } } } },
} as const;

@Injectable()
export class CalendarService {
  constructor(private readonly db: DatabaseService) {}

  async findAll() {
    const events = await this.db.calendar.findMany({
      orderBy: { startAt: 'asc' },
      include: includeRelations,
    });
    return events.map(mapEvent);
  }

  async create(dto: CreateEventDto, userId: number) {
    this.validateTimeBounds(dto.date, dto.endAt);
    await this.ensureParticipantsExist(dto.participants);

    try {
      const event = await this.db.calendar.create({
        data: {
          title: dto.title,
          description: dto.description,
          startAt: new Date(dto.date),
          endAt: dto.endAt ? new Date(dto.endAt) : null,
          typeValue: dto.typeValue ?? null,
          createdById: userId,
          participants: {
            create: (dto.participants ?? []).map((email) => ({
              user: { connect: { email } },
            })),
          },
        },
        include: includeRelations,
      });
      return mapEvent(event);
    } catch (e) {
      this.handlePrismaError(e);
    }
  }

  async update(id: number, dto: UpdateEventDto) {
    this.validateTimeBounds(dto.date, dto.endAt);
    await this.ensureParticipantsExist(dto.participants);

    const exists = await this.db.calendar.findUnique({ where: { id } });
    if (!exists) {
      throw new NotFoundException(`Мероприятие с id=${id} не найдено`);
    }

    try {
      return await this.db.$transaction(async (tx) => {
        if (dto.participants !== undefined) {
          await tx.eventParticipant.deleteMany({ where: { eventId: id } });
        }

        const event = await tx.calendar.update({
          where: { id },
          data: {
            title: dto.title,
            description: dto.description,
            startAt: dto.date ? new Date(dto.date) : undefined,
            endAt: dto.endAt ? new Date(dto.endAt) : undefined,
            typeValue: dto.typeValue,
            participants:
              dto.participants !== undefined
                ? {
                    create: dto.participants.map((email) => ({
                      user: { connect: { email } },
                    })),
                  }
                : undefined,
          },
          include: includeRelations,
        });

        return mapEvent(event);
      });
    } catch (e) {
      this.handlePrismaError(e);
    }
  }

  async remove(id: number) {
    const exists = await this.db.calendar.findUnique({ where: { id } });
    if (!exists) {
      throw new NotFoundException(`Мероприятие с id=${id} не найдено`);
    }
    await this.db.calendar.delete({ where: { id } });
  }

  private validateTimeBounds(date: string, endAt?: string | null) {
    if (!endAt) return;
    const startAt = new Date(date);
    const end = new Date(endAt);
    if (end <= startAt) {
      throw new BadRequestException({
        message: 'Дата окончания должна быть позже даты начала',
        error: 'Bad Request',
      });
    }
  }

  private async ensureParticipantsExist(participants?: string[]) {
    if (!participants || participants.length === 0) return;

    const unique = Array.from(new Set(participants));
    const found = await this.db.user.findMany({
      where: { email: { in: unique } },
      select: { email: true },
    });
    const foundEmails = new Set(found.map((u) => u.email));
    const missing = unique.filter((e) => !foundEmails.has(e));

    if (missing.length > 0) {
      throw new BadRequestException({
        message: `Участники с указанным email не найдены: ${missing.join(', ')}`,
        error: 'Bad Request',
      });
    }
  }

  private handlePrismaError(e: unknown): never {
    if (
      typeof e === 'object' &&
      e !== null &&
      'code' in e &&
      (e as { code?: string }).code === 'P2025'
    ) {
      throw new BadRequestException({
        message: 'Участник с указанным email не найден',
        error: 'Bad Request',
      });
    }
    throw e;
  }
}
