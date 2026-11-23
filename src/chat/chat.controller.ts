// src/chat/chat.controller.ts
import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ChatService } from './chat.service';
import { SendMessageDto } from './dto/send-message.dto';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth-guard'; 
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller('chat')
@UseGuards(JwtAuthGuard)
export class ChatController {
  constructor(private readonly chat: ChatService) {}

  @Get('messages')
  history() {
    return this.chat.history();
  }

  @Post('messages')
  send(@Body() dto: SendMessageDto, @CurrentUser('id') userId: number) {
    return this.chat.send(dto.text, userId);
  }
}