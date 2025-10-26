import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { UsersQueryParams } from '../../dto/users-query-params.input-dto';
import { PaginatedViewDto } from '../../../../core/dto/base.paginated.view-dto';
import { UserViewDto } from '../../dto/users.view-dto';
import { UserEntity } from '../entities/user.entity';

@Injectable()
export class UsersQueryRepository {
  constructor(
    @InjectRepository(UserEntity)
    private userRepo: Repository<UserEntity>,
  ) {}

  async findById(id: string) {
    const user = await this.userRepo.findOne({
      where: { id },
      relations: ['emailConfirmation', 'passwordRecovery'],
    });
    if (!user) throw new NotFoundException('user not found');
    return UserViewDto.mapToView(user);
  }
  async findByIds(userIds: string[]): Promise<UserEntity[]> {
    if (!userIds.length) return [];

    return this.userRepo.find({
      select: ['id', 'login'],
      where: { id: In(userIds) },
    });
  }

  async me(id: string) {
    const user = await this.userRepo.findOne({
      where: { id },
      relations: ['emailConfirmation', 'passwordRecovery'],
    });
    if (!user) throw new NotFoundException('user not found');
    return UserViewDto.mapToMe(user);
  }

  async findByLoginOrEmail(loginOrEmail: string): Promise<UserViewDto> {
    const user = await this.userRepo.findOne({
      where: [{ login: loginOrEmail }, { email: loginOrEmail }],
    });
    if (!user) throw new NotFoundException('user not found');

    return UserViewDto.mapToView(user);
  }

  async checkExistByLoginOrEmail(
    login: string,
    email: string,
  ): Promise<boolean> {
    const emailExists = await this.userRepo.findOne({ where: { email } });
    if (emailExists) throw new BadRequestException('email already used');

    const loginExists = await this.userRepo.findOne({ where: { login } });
    if (loginExists) throw new BadRequestException('login already used');

    return false;
  }

  async findAllUsers(
    query: UsersQueryParams,
  ): Promise<PaginatedViewDto<UserViewDto[]>> {
    const qb = this.userRepo.createQueryBuilder('user');
    if (query.searchLoginTerm) {
      qb.andWhere('user.login ILIKE :login', {
        login: `%${query.searchLoginTerm}%`,
      });
    }
    if (query.searchEmailTerm) {
      qb.andWhere('user.email ILIKE :email', {
        email: `%${query.searchEmailTerm}%`,
      });
    }
    const totalCount = await qb.getCount();
    const direction =
      query.sortDirection?.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
    const users = await qb
      .orderBy(`user.${query.sortBy}`, direction)
      .skip(query.calculateSkip())
      .take(query.pageSize)
      .getMany();
    const items = users.map((u) => UserViewDto.mapToView(u));

    return PaginatedViewDto.mapToView({
      items,
      totalCount,
      page: query.pageNumber,
      size: query.pageSize,
    });
  }
}
