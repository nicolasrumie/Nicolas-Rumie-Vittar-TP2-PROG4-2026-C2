import { IsIn, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class QueryPostsDto {
  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'La página debe ser un número' })
  @Min(1, { message: 'La página mínima es 1' })
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'El límite debe ser un número' })
  @Min(1, { message: 'El límite mínimo es 1' })
  limit?: number = 10;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'El offset debe ser un número' })
  @Min(0, { message: 'El offset mínimo es 0' })
  offset?: number = 0;

  @IsOptional()
  @IsString({ message: 'El orden debe ser un texto' })
  @IsIn(['fecha', 'likes'], {
    message: 'El ordenamiento solo puede ser "fecha" o "likes"',
  })
  sort?: string = 'fecha';

  @IsOptional()
  @IsString({ message: 'El userId debe ser un texto' })
  userId?: string;

  @IsOptional()
  @IsString({ message: 'El usuario debe ser un texto' })
  usuario?: string;
}
