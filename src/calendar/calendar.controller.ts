import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { CalendarService } from './calendar.service';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth-guard'; 
import { RolesGuard } from 'src/auth/guards/roles.guard'; 
import { Roles } from 'src/auth/decorators/roles.decorator'; 
import { CurrentUser } from 'src/auth/decorators/current-user.decorator';

@Controller('calendar/events')
@UseGuards(JwtAuthGuard, RolesGuard)
export class CalendarController {
  constructor(private readonly calendar: CalendarService) {}

  @Get()
  findAll() {
    return this.calendar.findAll();
  }

  @Post()
  @Roles('ADMIN')
  create(@Body() dto: CreateEventDto, @CurrentUser('id') userId: number) {
    return this.calendar.create(dto, userId);
  }

  @Put(':id')
  @Roles('ADMIN')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateEventDto) {
    return this.calendar.update(id, dto);
  }

  @Delete(':id')
  @Roles('ADMIN')
  @HttpCode(204)
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.calendar.remove(id);
  }
}