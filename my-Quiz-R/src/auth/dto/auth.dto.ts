import { Role, SchoolLevel } from '@prisma/client';
import { IsEmail, IsEnum, IsNotEmpty, IsOptional, IsString, MinLength } from 'class-validator';

export class LoginDto {
  @IsString()
  @IsNotEmpty({ message: 'Email atau Username harus diisi' })
  identifier!: string;

  @IsString()
  @IsNotEmpty({ message: 'Password harus diisi' })
  password!: string;
}

export class SignUpDto {
  @IsString()
  @IsNotEmpty({ message: 'Nama harus diisi' })
  name!: string;

  @IsString()
  @IsNotEmpty({ message: 'Username harus diisi' })
  username!: string;

  @IsString()
  @MinLength(6, { message: 'Password minimal 6 karakter' })
  password!: string;

  @IsEnum(Role, { message: 'Role harus Teacher atau Student' })
  role!: Role;

  @IsEnum(SchoolLevel, {
    message: 'Jenjang harus SD, SMP, SMA, PERGURUAN_TINGGI, atau PUBLIC',
  })
  schoolLevel!: SchoolLevel;

  @IsOptional()
  @IsEmail({}, { message: 'Format email tidak valid' })
  email?: string;
}

export class ForgotPasswordDto {
  @IsString()
  @IsNotEmpty({ message: 'Email atau Username harus diisi' })
  identifier!: string;
}

export class ResetPasswordDto {
  @IsString()
  @IsNotEmpty({ message: 'Token harus diisi' })
  token!: string;

  @IsString()
  @MinLength(6, { message: 'Password minimal 6 karakter' })
  newPassword!: string;
}

export class UpdateProfileDto {
  @IsString()
  @IsNotEmpty({ message: 'Nama tidak boleh kosong' })
  name!: string;

  @IsEnum(SchoolLevel, {
    message: 'Jenjang harus SD, SMP, SMA, PERGURUAN_TINGGI, atau PUBLIC',
  })
  schoolLevel!: SchoolLevel;

  @IsOptional()
  avatarUrl?: string | null;
}

export class UpdateAvatarDto {
  @IsOptional()
  avatarUrl?: string | null;
}
