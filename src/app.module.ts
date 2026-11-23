import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ConfigModule } from "@nestjs/config";
import { DatabaseModule } from './database/database.module';
import { RoleModule } from './role/role.module';
import { CalendarModule } from './calendar/calendar.module';
import { ChatModule } from './chat/chat.module';

@Module({
  imports: [ConfigModule.forRoot({
      envFilePath: `.${process.env.NODE_ENV}.env`,
      isGlobal: true
   }),
   AuthModule, 
   UsersModule, DatabaseModule, RoleModule, CalendarModule, ChatModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
