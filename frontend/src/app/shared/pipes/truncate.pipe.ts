import { Pipe, PipeTransform } from '@angular/core';

/**
 * Pipe Personalizada: TruncatePipe (`truncate`)
 *
 * ¿Qué hace?
 * Trunca textos largos de manera elegante con elipsis (`...`), garantizando que
 * no se corten palabras a la mitad cuando `preserveWords` está activado.
 *
 * Parámetros:
 * - `limit`: longitud máxima permitida (default: 80 caracteres).
 * - `trail`: sufijo al recortar (default: '...').
 * - `preserveWords`: si es true, busca el último espacio antes del límite para no romper palabras.
 *
 * Ejemplos de uso:
 * ```html
 * <!-- Recorte básico a 60 caracteres -->
 * <p>{{ post.descripcion | truncate:60 }}</p>
 *
 * <!-- Recorte a 30 caracteres con sufijo personalizado -->
 * <span>{{ user.descripcion | truncate:30:' (leer más)' }}</span>
 * ```
 */
@Pipe({
  name: 'truncate',
  standalone: true,
})
export class TruncatePipe implements PipeTransform {
  transform(
    value: string | null | undefined,
    limit: number = 80,
    trail: string = '...',
    preserveWords: boolean = true,
  ): string {
    if (!value) return '';

    const str = value.toString().trim();
    if (str.length <= limit) {
      return str;
    }

    if (!preserveWords) {
      return str.substring(0, limit).trim() + trail;
    }

    // Recorta respetando el límite de palabras
    const truncated = str.substring(0, limit);
    const lastSpaceIndex = truncated.lastIndexOf(' ');

    if (lastSpaceIndex > 0) {
      return truncated.substring(0, lastSpaceIndex).trim() + trail;
    }

    return truncated.trim() + trail;
  }
}
