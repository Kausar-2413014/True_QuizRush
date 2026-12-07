import { IsInt, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';

export class PurchaseItemDto {
  @IsString()
  @IsNotEmpty({ message: 'itemId wajib diisi.' })
  itemId!: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  quantity?: number;
}

export class UseItemDto {
  @IsString()
  @IsNotEmpty({ message: 'itemId wajib diisi.' })
  itemId!: string;
}
