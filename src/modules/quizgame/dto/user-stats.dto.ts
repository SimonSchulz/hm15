export class UserStatsDto {
  sumScore!: number;
  avgScores!: number;
  gamesCount!: number;
  winsCount!: number;
  lossesCount!: number;
  drawsCount!: number;
  player!: {
    id: string;
    login: string;
  };
}

export class UsersTopResponseDto {
  pagesCount!: number;
  page!: number;
  pageSize!: number;
  totalCount!: number;
  items!: UserStatsDto[];
}
