import {
  IsArray,
  IsISO8601,
  IsOptional,
  IsString,
  Length,
} from 'class-validator';

export class CreateEventDto {
  @IsString()
  @Length(1, 100, { message: 'Название должно быть от 1 до 100 символов' })
  title: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsISO8601({}, { message: 'date должно быть в формате ISO 8601' })
  date: string;

  @IsOptional()
  @IsISO8601()
  endAt?: string;

  @IsOptional()
  @IsString()
  @Length(1, 30)
  typeValue?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  participants?: string[];
}