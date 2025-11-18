import { IsString, MinLength, MaxLength, IsArray } from 'class-validator';

export class QuestionDTO {
  @IsString()
  @MinLength(10)
  @MaxLength(500)
  body!: string;

  @IsArray()
  @IsString({ each: true })
  correctAnswers!: string[];
}
