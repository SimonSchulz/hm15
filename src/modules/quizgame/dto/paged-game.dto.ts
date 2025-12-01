import { PairEntity } from '../entities/pair.entity';

export interface PagedGamesDto {
  pagesCount: number;
  page: number;
  pageSize: number;
  totalCount: number;
  items: PairEntity[];
}
