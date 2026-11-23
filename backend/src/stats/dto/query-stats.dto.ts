import { IsOptional, IsString } from 'class-validator';

/**
 * DTO para la consulta de estadísticas con filtro temporal (Sprint 4).
 *
 * Permite recibir parámetros opcionales `from` y `to` en formato YYYY-MM-DD
 * para delimitar el rango de análisis de las agregaciones en MongoDB.
 */
export class QueryStatsDto {
  /**
   * Fecha de inicio del intervalo (formato ISO o YYYY-MM-DD).
   */
  @IsOptional()
  @IsString({ message: 'El parámetro "from" debe ser una cadena de texto' })
  from?: string;

  /**
   * Fecha de fin del intervalo (formato ISO o YYYY-MM-DD).
   */
  @IsOptional()
  @IsString({ message: 'El parámetro "to" debe ser una cadena de texto' })
  to?: string;
}
