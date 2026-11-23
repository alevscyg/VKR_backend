import { Module } from '@nestjs/common';
import { CalendarService } from './calendar.service';
import { CalendarController } from './calendar.controller';
import { DatabaseModule } from 'src/database/database.module';

@Module({
  providers: [CalendarService],
  controllers: [CalendarController],
  imports : [DatabaseModule],
  exports: [CalendarService]
})
export class CalendarModule {}
