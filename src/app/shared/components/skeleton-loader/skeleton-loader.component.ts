import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-skeleton-loader',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (variant() === 'product-grid') {
      <div class="skeleton-grid" aria-busy="true" aria-label="Loading products">
        @for (item of items(); track item) {
          <div class="skeleton-card">
            <div class="skeleton skeleton--image"></div>
            <div class="skeleton-card__body">
              <div class="skeleton skeleton--line-sm"></div>
              <div class="skeleton skeleton--line-lg"></div>
              <div class="skeleton skeleton--line-md"></div>
            </div>
          </div>
        }
      </div>
    } @else {
      <div class="skeleton-lines" aria-busy="true" aria-label="Loading content">
        @for (item of items(); track item) {
          <div class="skeleton skeleton--line-lg"></div>
        }
      </div>
    }
  `,
  styles: `
    .skeleton-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
      gap: var(--space-6);
    }

    .skeleton-card {
      background: var(--color-surface);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-xl);
      overflow: hidden;

      &__body {
        padding: var(--space-4);
        display: flex;
        flex-direction: column;
        gap: var(--space-3);
      }
    }

    .skeleton-lines {
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
    }

    .skeleton {
      background: linear-gradient(90deg, #e2e8f0 25%, #f1f5f9 50%, #e2e8f0 75%);
      background-size: 200% 100%;
      animation: shimmer 1.4s infinite;
      border-radius: var(--radius-md);

      &--image {
        aspect-ratio: 4 / 3;
        border-radius: 0;
      }
      &--line-sm { height: 12px; width: 45%; }
      &--line-md { height: 16px; width: 65%; }
      &--line-lg { height: 20px; width: 100%; }
    }

    @keyframes shimmer {
      from { background-position: 200% 0; }
      to { background-position: -200% 0; }
    }
  `,
})
export class SkeletonLoaderComponent {
  readonly variant = input<'product-grid' | 'lines'>('product-grid');
  readonly count = input<number>(4);

  protected items(): number[] {
    return Array.from({ length: this.count() }, (_, i) => i);
  }
}
