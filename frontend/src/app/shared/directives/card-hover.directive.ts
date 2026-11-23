import {
  Directive,
  ElementRef,
  HostListener,
  Input,
  Renderer2,
  OnInit,
} from '@angular/core';

/**
 * Directiva de Atributo Personalizada: CardHoverDirective (`appCardHover`)
 *
 * ¿Qué hace?
 * Aplica de forma elegante y consistente micro-interacciones visuales de elevación,
 * resplandor dorado (estilo nórdico Tastor) y escala sutil sobre tarjetas, publicaciones
 * y paneles interactivos al pasar el cursor por encima (`hover`).
 *
 * ¿Cómo funciona?
 * 1. En `ngOnInit` inicializa la transición CSS fluida (`transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1)`).
 * 2. Escucha `@HostListener('mouseenter')`:
 *    - Eleva la tarjeta 3 píxeles hacia arriba (`translateY(-3px)`).
 *    - Aplica un resplandor ámbar sutil en el borde (`rgba(245, 158, 11, 0.4)`).
 *    - Aplica una sombra difusa profunda para dar sensación de volumen 3D.
 * 3. Escucha `@HostListener('mouseleave')`:
 *    - Restablece suavemente las propiedades a sus valores iniciales.
 *
 * Ejemplos de uso:
 * ```html
 * <!-- Elevación y resplandor por defecto -->
 * <div class="bg-slate-900 rounded-2xl p-4" appCardHover>
 *   Contenido de tarjeta
 * </div>
 *
 * <!-- Con elevación o resplandor configurables -->
 * <article [appCardHover]="true" [hoverElevate]="true" [hoverGlow]="true">
 *   Post Card
 * </article>
 * ```
 */
@Directive({
  selector: '[appCardHover]',
  standalone: true,
})
export class CardHoverDirective implements OnInit {
  @Input() hoverElevate: boolean = true;
  @Input() hoverGlow: boolean = true;
  @Input() hoverScale: boolean = false;

  private originalTransform = '';
  private originalBoxShadow = '';
  private originalBorderColor = '';

  constructor(
    private el: ElementRef<HTMLElement>,
    private renderer: Renderer2,
  ) {}

  ngOnInit(): void {
    // Configura la transición fluida en el elemento
    this.renderer.setStyle(
      this.el.nativeElement,
      'transition',
      'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
    );
    this.renderer.setStyle(this.el.nativeElement, 'will-change', 'transform, box-shadow');
  }

  @HostListener('mouseenter')
  onMouseEnter(): void {
    const currentStyles = window.getComputedStyle(this.el.nativeElement);
    this.originalTransform = currentStyles.transform !== 'none' ? currentStyles.transform : '';
    this.originalBoxShadow = currentStyles.boxShadow !== 'none' ? currentStyles.boxShadow : '';
    this.originalBorderColor = currentStyles.borderColor;

    let transform = '';
    if (this.hoverElevate) {
      transform += 'translateY(-3px) ';
    }
    if (this.hoverScale) {
      transform += 'scale(1.01) ';
    }

    if (transform) {
      this.renderer.setStyle(this.el.nativeElement, 'transform', transform.trim());
    }

    if (this.hoverGlow) {
      this.renderer.setStyle(
        this.el.nativeElement,
        'box-shadow',
        '0 12px 24px -6px rgba(0, 0, 0, 0.5), 0 0 15px 1px rgba(245, 158, 11, 0.25)',
      );
      this.renderer.setStyle(
        this.el.nativeElement,
        'border-color',
        'rgba(245, 158, 11, 0.45)',
      );
    }
  }

  @HostListener('mouseleave')
  onMouseLeave(): void {
    this.renderer.setStyle(
      this.el.nativeElement,
      'transform',
      this.originalTransform || 'none',
    );
    this.renderer.setStyle(
      this.el.nativeElement,
      'box-shadow',
      this.originalBoxShadow || 'none',
    );
    if (this.hoverGlow) {
      this.renderer.setStyle(
        this.el.nativeElement,
        'border-color',
        this.originalBorderColor || '',
      );
    }
  }
}
