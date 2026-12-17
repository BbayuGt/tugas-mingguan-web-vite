import { IsString, MaxLength, MinLength } from 'class-validator';

export class SuggestModerationDto {
  @IsString()
  @MinLength(3)
  @MaxLength(500)
  message: string;
}
