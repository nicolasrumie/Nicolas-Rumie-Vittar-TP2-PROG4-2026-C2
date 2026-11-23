import { Pipe, PipeTransform } from '@angular/core';

export type RoleBadgeFormat = 'full' | 'text' | 'icon';

/**
 * Pipe Personalizada: RoleBadgePipe (`roleBadge`)
 *
 * ¿Qué hace?
 * Convierte el identificador en bruto del rol (`'usuario'` o `'administrador'`)
 * en una representación visual enriquecida con icono y tipografía adecuada.
 *
 * Parámetros:
 * - `format`:
 *   - `'full'` (default): "🛡️ Administrador" / "👤 Usuario"
 *   - `'text'`: "Administrador" / "Usuario"
 *   - `'icon'`: "🛡️" / "👤"
 *
 * Ejemplo de uso:
 * ```html
 * <span class="badge">{{ user.rol | roleBadge }}</span>
 * <span class="icon">{{ user.rol | roleBadge:'icon' }}</span>
 * ```
 */
@Pipe({
  name: 'roleBadge',
  standalone: true,
})
export class RoleBadgePipe implements PipeTransform {
  transform(
    role: string | null | undefined,
    format: RoleBadgeFormat = 'full',
  ): string {
    const normalized = (role || '').toString().toLowerCase().trim();
    const isAdmin = normalized === 'administrador' || normalized === 'admin';

    if (isAdmin) {
      switch (format) {
        case 'icon':
          return '🛡️';
        case 'text':
          return 'Administrador';
        case 'full':
        default:
          return '🛡️ Administrador';
      }
    }

    switch (format) {
      case 'icon':
        return '👤';
      case 'text':
        return 'Usuario';
      case 'full':
      default:
        return '👤 Usuario';
    }
  }
}
