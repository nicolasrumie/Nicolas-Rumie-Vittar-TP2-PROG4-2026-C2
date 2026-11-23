import {
  Directive,
  ElementRef,
  HostListener,
  Input,
  Renderer2,
} from '@angular/core';

/**
 * Directiva de Atributo Personalizada: ImgFallbackDirective (`appImgFallback`)
 *
 * ¿Qué hace?
 * Garantiza que ninguna imagen de la aplicación (avatares de usuario, imágenes de posts, etc.)
 * se muestre rota o vacía ante errores 404, URLs caídas o falta de foto de perfil.
 *
 * ¿Cómo funciona?
 * 1. Escucha el evento `error` nativo del elemento `<img>` mediante `@HostListener('error')`.
 * 2. Si la imagen falla al cargar, reemplaza automáticamente el atributo `src`
 *    por una imagen de respaldo predeterminada (un avatar SVG dorado con temática Tastor
 *    en base64 integrado, o la URL especificada en `@Input('appImgFallback')`).
 * 3. Incorpora un seguro contra bucles infinitos (`hasFailed`) para evitar llamadas recursivas
 *    si la imagen de respaldo tampoco existiese.
 *
 * Ejemplos de uso:
 * ```html
 * <!-- Usa el avatar vikingo dorado por defecto -->
 * <img [src]="user.fotoUrl" appImgFallback alt="Foto de perfil" />
 *
 * <!-- Usa una imagen de respaldo personalizada -->
 * <img [src]="post.urlImagen" [appImgFallback]="'/assets/placeholder-post.png'" />
 * ```
 */
@Directive({
  selector: 'img[appImgFallback], [appImgFallback]',
  standalone: true,
})
export class ImgFallbackDirective {
  /**
   * URL de la imagen de respaldo alternativa opcional.
   */
  @Input('appImgFallback') customFallback?: string;

  /**
   * Bandera para evitar bucles de reintentos infinitos si el fallback también fallase.
   */
  private hasFailed = false;

  /**
   * Avatar SVG por defecto en base64 con el escudo dorado vikingo de Tastor.
   */
  private readonly defaultAvatar =
    'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="%23f59e0b"/><stop offset="100%" stop-color="%23b45309"/></linearGradient></defs><rect width="100" height="100" rx="50" fill="%231e293b"/><path d="M50 20c-16 0-25 12-25 24 0 10 5 18 13 22v8c0 2 2 4 4 4h16c2 0 4-2 4-4v-8c8-4 13-12 13-22 0-12-9-24-25-24zm-10 22a4 4 0 1 1 8 0 4 4 0 0 1-8 0zm20 0a4 4 0 1 1 8 0 4 4 0 0 1-8 0z" fill="url(%23g)"/><path d="M38 72h24v4H38z" fill="%23f59e0b"/></svg>';

  constructor(
    private el: ElementRef<HTMLImageElement>,
    private renderer: Renderer2,
  ) {}

  @HostListener('error')
  onError(): void {
    if (this.hasFailed) return;
    this.hasFailed = true;

    const fallbackUrl = this.customFallback || this.defaultAvatar;
    this.renderer.setAttribute(this.el.nativeElement, 'src', fallbackUrl);
    this.renderer.addClass(this.el.nativeElement, 'img-fallback-applied');
  }
}
