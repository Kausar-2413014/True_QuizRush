import { IsBoolean, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class ToggleBanDto {
  @IsBoolean()
  isBanned!: boolean;

  @IsOptional()
  @IsString()
  banReason?: string;
}

export class ResetWebsiteDto {
  @IsString()
  @IsNotEmpty({ message: 'Konfirmasi reset harus diisi.' })
  confirmationText!: string;
}
