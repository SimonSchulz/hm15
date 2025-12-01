import { BaseQueryParams } from '../../../core/dto/base.query-params.input-dto';
import { IsOptional, IsEnum } from 'class-validator';

export enum MyGamesSortBy {
  PairCreatedDate = 'pairCreatedDate',
  Status = 'status',
}

export class MyGamesQueryParams extends BaseQueryParams {
  @IsOptional()
  @IsEnum(MyGamesSortBy)
  sortBy: MyGamesSortBy = MyGamesSortBy.PairCreatedDate;
}
