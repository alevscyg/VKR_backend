import { Module } from '@nestjs/common';
import { ChatService } from './chat.service';
import { ChatController } from './chat.controller';
import { DatabaseModule } from 'src/database/database.module';

@Module({
  providers: [ChatService],
  controllers: [ChatController],
  imports : [DatabaseModule]
})
export class ChatModule {}
