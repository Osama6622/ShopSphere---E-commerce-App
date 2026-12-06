import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideAngularModule, ShoppingCart, Trash2 } from 'lucide-angular';
import { BreadcrumbsComponent } from '../../shared/components/breadcrumbs/breadcrumbs.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { RatingStarsComponent } from '../../shared/components/rating-stars/rating-stars.component';
import { ImageFallbackDirective } from '../../shared/directives/image-fallback.directive';
import { CurrencyFormatPipe } from '../../shared/pipes/currency-format.pipe';
import { getEffectiveUnitPrice } from '../../shared/utils/cart-calculations.util';
import { WishlistStore } from '../../state/wishlist.store';

@Component({
  selector: 'app-wishlist-page',
  standalone: true,
  imports: [
    RouterLink,
    LucideAngularModule,
    CurrencyFormatPipe,
    ImageFallbackDirective,
    BreadcrumbsComponent,
    EmptyStateComponent,
    RatingStarsComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="container page-section">
      <app-breadcrumbs [items]="[{ label: 'Home', link: '/' }, { label: 'Wishlist' }]" />

      <div class="section-header">
        <div>
          <h1 class="section-header__title">My Wishlist</h1>
          @if (!wishlistStore.isEmpty()) {
            <p class="section-header__subtitle">{{ wishlistStore.count() }} saved item(s)</p>
          }
        </div>
        @if (!wishlistStore.isEmpty()) {
          <button type="button" class="btn btn--ghost btn--sm" (click)="wishlistStore.clear()">
            Clear Wishlist
          </button>
        }
      </div>

      @if (wishlistStore.isEmpty()) {
        <app-empty-state
          title="Your wishlist is empty"
          description="Save items you love while browsing so you can compare and move them to your cart anytime."
          actionLabel="Explore Products"
          actionLink="/products"
        />
      } @else {
        <div class="wishlist-grid">
          @for (product of wishlistStore.items(); track product.id) {
            <article class="wish-card">
              <a [routerLink]="['/products', product.slug]" class="wish-card__media">
                <img [src]="product.images[0]" [alt]="product.name" appImageFallback />
              </a>
              <div class="wish-card__body">
                <span class="wish-card__brand">{{ product.brand }}</span>
                <h2 class="wish-card__title">
                  <a [routerLink]="['/products', product.slug]">{{ product.name }}</a>
                </h2>
                <app-rating-stars
                  [rating]="product.rating"
                  [reviewCount]="product.reviewCount"
                  [size]="13"
                />
                <div class="wish-card__price">
                  {{ getEffectiveUnitPrice(product) | currencyFormat }}
                </div>
                <div class="wish-card__actions">
                  <button
                    type="button"
                    class="btn btn--accent btn--sm wish-card__move"
                    [disabled]="product.stock <= 0"
                    (click)="wishlistStore.moveToCart(product)"
                  >
                    <lucide-icon [img]="ShoppingCart" [size]="15" aria-hidden="true" />
                    {{ product.stock > 0 ? 'Move to Cart' : 'Out of Stock' }}
                  </button>
                  <button
                    type="button"
                    class="btn btn--outline btn--sm"
                    [attr.aria-label]="'Remove ' + product.name + ' from wishlist'"
                    (click)="wishlistStore.remove(product.id)"
                  >
                    <lucide-icon [img]="Trash2" [size]="15" />
                  </button>
                </div>
              </div>
            </article>
          }
        </div>
      }
    </section>
  `,
  styles: `
    @use 'mixins' as *;

    .wishlist-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: var(--space-6);

      @include sm {
        grid-template-columns: repeat(2, 1fr);
      }
      @include lg {
        grid-template-columns: repeat(4, 1fr);
      }
    }

    .wish-card {
      @include card-surface;
      overflow: hidden;
      display: flex;
      flex-direction: column;

      &__media {
        aspect-ratio: 4 / 3;
        background: var(--color-surface-subtle);
        overflow: hidden;

        img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
      }

      &__body {
        padding: var(--space-4);
        display: flex;
        flex-direction: column;
        gap: var(--space-2);
        flex: 1;
      }

      &__brand {
        font-size: var(--text-xs);
        font-weight: 700;
        text-transform: uppercase;
        color: var(--color-text-muted);
      }

      &__title {
        font-size: var(--text-base);
        a:hover { color: var(--color-accent-600); }
      }

      &__price {
        font-family: var(--font-display);
        font-size: var(--text-lg);
        font-weight: 700;
        color: var(--color-primary-900);
        margin-top: var(--space-1);
      }

      &__actions {
        margin-top: auto;
        padding-top: var(--space-3);
        display: flex;
        gap: var(--space-2);
      }

      &__move {
        flex: 1;
      }
    }
  `,
})
export class WishlistPageComponent {
  protected readonly wishlistStore = inject(WishlistStore);
  protected readonly getEffectiveUnitPrice = getEffectiveUnitPrice;
  protected readonly ShoppingCart = ShoppingCart;
  protected readonly Trash2 = Trash2;
}
