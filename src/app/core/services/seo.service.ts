import { DOCUMENT } from '@angular/common';
import { inject, Injectable } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';

export interface SeoConfig {
  title: string;
  description?: string;
  image?: string;
  canonicalPath?: string;
}

@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly document = inject(DOCUMENT);

  update(config: SeoConfig): void {
    const fullTitle = config.title.includes('ShopSphere')
      ? config.title
      : `${config.title} | ShopSphere`;

    this.title.setTitle(fullTitle);
    this.meta.updateTag({ property: 'og:title', content: fullTitle });

    if (config.description) {
      this.meta.updateTag({ name: 'description', content: config.description });
      this.meta.updateTag({ property: 'og:description', content: config.description });
    }

    if (config.image) {
      this.meta.updateTag({ property: 'og:image', content: config.image });
    }

    if (config.canonicalPath !== undefined) {
      this.setCanonicalUrl(config.canonicalPath);
    }
  }

  private setCanonicalUrl(path: string): void {
    const origin = this.document.location?.origin ?? 'https://shopsphere.example.com';
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    const href = `${origin}${cleanPath}`;

    let link = this.document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = this.document.createElement('link');
      link.setAttribute('rel', 'canonical');
      this.document.head.appendChild(link);
    }
    link.setAttribute('href', href);
  }
}

@Injectable({ providedIn: 'root' })
export class ShopSphereTitleStrategy extends TitleStrategy {
  private readonly seo = inject(SeoService);

  override updateTitle(snapshot: RouterStateSnapshot): void {
    const routeTitle = this.buildTitle(snapshot);
    this.seo.update({
      title: routeTitle ?? 'Modern Premium E-Commerce',
      canonicalPath: snapshot.url,
    });
  }
}
