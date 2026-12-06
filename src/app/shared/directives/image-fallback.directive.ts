import { Directive, ElementRef, HostListener, inject, input } from '@angular/core';

const DEFAULT_FALLBACK_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600">
      <rect width="600" height="600" fill="#F1F5F9"/>
      <rect x="210" y="210" width="180" height="180" rx="20" fill="#E2E8F0"/>
      <circle cx="270" cy="270" r="22" fill="#94A3B8"/>
      <path d="M230 355l52-52 38 38 26-26 24 40z" fill="#94A3B8"/>
    </svg>`,
  );

@Directive({
  selector: 'img[appImageFallback]',
  standalone: true,
})
export class ImageFallbackDirective {
  private readonly el = inject<ElementRef<HTMLImageElement>>(ElementRef);
  readonly appImageFallback = input<string>('');
  private applied = false;

  @HostListener('error')
  onError(): void {
    if (this.applied) {
      return;
    }
    this.applied = true;
    this.el.nativeElement.src = this.appImageFallback() || DEFAULT_FALLBACK_SVG;
  }
}
