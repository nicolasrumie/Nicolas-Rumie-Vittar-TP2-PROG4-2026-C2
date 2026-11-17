import { IsNumber, IsOptional, Min } from 'class-validator';
import { Type } from 'class-transformer';

/**
 * DTO para la paginación y consulta de comentarios.
 * Permite paginación acumulativa en el frontend ("Cargar más").
 */
export class QueryCommentsDto {
  /**
   * Cantidad de comentarios a obtener por tanda (por defecto: 10).
   */
  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'El límite debe ser un número' })
  @Min(1, { message: 'El límite mínimo es 1' })
  limit?: number = 10;

  /**
   * Desplazamiento / salto de comentarios para paginar acumulativamente (por defecto: 0).
   */
  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'El offset debe ser un número' })
  @Min(0, { message: 'El offset mínimo es 0' })
  offset?: number = 0;
}
