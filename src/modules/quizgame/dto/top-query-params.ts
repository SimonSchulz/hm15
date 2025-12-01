import {
  IsEnum,
  IsInt,
  IsOptional,
  IsArray,
  Min,
  IsString,
} from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { BaseQueryParams } from '../../../core/dto/base.query-params.input-dto';

export enum UsersTopSortBy {
  SumScore = 'sumScore',
  AvgScores = 'avgScores',
  GamesCount = 'gamesCount',
  WinsCount = 'winsCount',
  LossesCount = 'lossesCount',
  DrawsCount = 'drawsCount',
}

export class UsersTopQueryParams extends BaseQueryParams {
  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return [value];
    }
    return value;
  })
  @IsArray()
  @IsString({ each: true })
  @Type(() => String)
  sort: string[] = ['avgScores desc', 'sumScore desc'];
}
