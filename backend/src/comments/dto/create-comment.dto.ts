import { IsNotEmpty, IsString } from 'class-validator';

/**
 * DTO para la creación de un nuevo comentario.
 * 
 * Valida que el texto no esté vacío y sea de tipo string,
*/
export class CreateCommentDto {
  /**
   * Texto del comentario redactado por el usuario.
   */
  @IsNotEmpty({ message: 'El comentario no puede estar vacío' })
  @IsString({ message: 'El comentario debe ser una cadena de texto' })
  texto: string;
}
