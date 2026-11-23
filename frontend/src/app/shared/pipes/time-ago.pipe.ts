import { Pipe, PipeTransform } from '@angular/core';

/**
 * Pipe Personalizada: TimeAgoPipe (`timeAgo`)
 *
 * ¿Qué hace?
 * Convierte cualquier fecha (string ISO, Date o timestamp numérico) en una
 * representación legible de tiempo transcurrido relativo en español.
 *
 * Ejemplos de salida:
 * - Menos de 1 minuto: "hace unos segundos"
 * - 1 a 59 minutos: "hace 5 min", "hace 1 min"
 * - 1 a 23 horas: "hace 2 h", "hace 1 h"
 * - 1 día: "ayer a las 14:30"
 * - 2 a 6 días: "hace 3 días"
 * - 7 o más días: "23/11/2026"
 *
 * Ejemplo de uso en plantilla HTML:
 * ```html
 * <span>{{ post.createdAt | timeAgo }}</span>
 * <span>{{ comment.createdAt | timeAgo }}</span>
 * ```
 */
@Pipe({
  name: 'timeAgo',
  standalone: true,
})
export class TimeAgoPipe implements PipeTransform {
  transform(value: string | Date | number | null | undefined): string {
    if (!value) return '';

    const date = value instanceof Date ? value : new Date(value);
    if (isNaN(date.getTime())) return '';

    const now = Date.now();
    const elapsedSeconds = Math.floor((now - date.getTime()) / 1000);

    // Si la fecha es en el futuro (desfase de reloj leve), mostramos "recién"
    if (elapsedSeconds < 5) {
      return 'recién';
    }

    if (elapsedSeconds < 60) {
      return 'hace unos segundos';
    }

    const elapsedMinutes = Math.floor(elapsedSeconds / 60);
    if (elapsedMinutes < 60) {
      return `hace ${elapsedMinutes} ${elapsedMinutes === 1 ? 'min' : 'mins'}`;
    }

    const elapsedHours = Math.floor(elapsedMinutes / 60);
    if (elapsedHours < 24) {
      return `hace ${elapsedHours} ${elapsedHours === 1 ? 'h' : 'hs'}`;
    }

    const elapsedDays = Math.floor(elapsedHours / 24);
    if (elapsedDays === 1) {
      const timeStr = date.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });
      return `ayer a las ${timeStr}`;
    }

    if (elapsedDays < 7) {
      return `hace ${elapsedDays} días`;
    }

    // Más de una semana: formato DD/MM/AAAA
    return date.toLocaleDateString('es-AR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  }
}
