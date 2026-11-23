import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class ChatService {
  constructor(private readonly db: DatabaseService) {}

  async history(limit = 100) {
    const messages = await this.db.chatMessage.findMany({
      orderBy: { createdAt: 'asc' },
      take: limit,
      include: { user: { select: { email: true } } },
    });

    return messages.map((m) => ({
      id: m.id,
      text: m.text,
      author: m.user.email,
      createdAt: m.createdAt.toISOString(),
    }));
  }

  async send(text: string, userId: number) {
    const message = await this.db.chatMessage.create({
      data: { text, userId },
      include: { user: { select: { email: true } } },
    });
    return {
      id: message.id,
      text: message.text,
      author: message.user.email,
      createdAt: message.createdAt.toISOString(),
    };
  }
}