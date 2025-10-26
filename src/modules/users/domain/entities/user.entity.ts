import { randomUUID } from 'crypto';
import { addMinutes } from 'date-fns';
import { PasswordRecoveryEntity } from '../../infrastructure/entities/password-recovery.entity';
import { EmailConfirmationEntity } from '../../infrastructure/entities/email-confirmation.entity';
import { UserEntity } from '../../infrastructure/entities/user.entity';

export class User {
  login!: string;
  email!: string;
  passwordHash!: string;
  createdAt!: Date;
  emailConfirmation!: {
    confirmationCode: string;
    expirationDate: string;
    isConfirmed: boolean;
  };
  passwordRecovery!: {
    recoveryCode: string | null;
    expirationDate: Date | null;
  };

  static createUser(
    login: string,
    email: string,
    passwordHash: string,
    isAdmin?: boolean,
  ) {
    const user = new User();
    user.login = login;
    user.email = email;
    user.passwordHash = passwordHash;
    user.createdAt = new Date();
    user.emailConfirmation = {
      confirmationCode: randomUUID(),
      expirationDate: addMinutes(new Date(), 10).toISOString(),
      isConfirmed: !!isAdmin,
    };
    user.passwordRecovery = {
      recoveryCode: null,
      expirationDate: user.createdAt,
    };

    return User.mapDomainUserToEntity(user);
  }

  static mapDomainUserToEntity(user: User): UserEntity {
    const userEntity = new UserEntity();
    userEntity.login = user.login;
    userEntity.email = user.email;
    userEntity.passwordHash = user.passwordHash;
    userEntity.createdAt = new Date(user.createdAt);

    const emailConf = new EmailConfirmationEntity();
    emailConf.confirmationCode = user.emailConfirmation.confirmationCode;
    emailConf.expirationDate = new Date(user.emailConfirmation.expirationDate);
    emailConf.isConfirmed = user.emailConfirmation.isConfirmed;
    emailConf.user = userEntity;
    userEntity.emailConfirmation = emailConf;

    const passwordRec = new PasswordRecoveryEntity();
    passwordRec.recoveryCode = user.passwordRecovery.recoveryCode;
    passwordRec.expirationDate = user.passwordRecovery.expirationDate
      ? new Date(user.passwordRecovery.expirationDate)
      : null;
    passwordRec.user = userEntity;
    userEntity.passwordRecovery = passwordRec;

    return userEntity;
  }
}
