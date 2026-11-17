import { IsNotEmpty, IsString } from 'class-validator';

/**
 * DTO para la modificación de un comentario existente.
 * 
 * Valida que el texto no esté vacío y sea de tipo string,
 * sin restricciones artificiales de longitud no solicitadas en la consigna.
 */
export class UpdateCommentDto {
  /**
   * Nuevo texto del comentario editado por su autor original.
   */
  @IsNotEmpty({ message: 'El texto del comentario es obligatorio' })
  @IsString({ message: 'El texto del comentario debe ser una cadena de texto' })
  texto: string;
}
