import { IsString, Length } from 'class-validator';

export class SendMessageDto {
  @IsString()
  @Length(1, 1000, { message: 'Сообщение должно быть от 1 до 1000 символов' })
  text: string;
}