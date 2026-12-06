import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideAngularModule, Heart, ShoppingCart } from 'lucide-angular';
import { Product } from '../../../core/models';
import { CartStore } from '../../../state/cart.store';
import { WishlistStore } from '../../../state/wishlist.store';
import { ImageFallbackDirective } from '../../directives/image-fallback.directive';
import { CurrencyFormatPipe } from '../../pipes/currency-format.pipe';
import {
  getDiscountPercentage,
  getEffectiveUnitPrice,
} from '../../utils/cart-calculations.util';
import { RatingStarsComponent } from '../rating-stars/rating-stars.component';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [
    RouterLink,
    LucideAngularModule,
    CurrencyFormatPipe,
    ImageFallbackDirective,
    RatingStarsComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article class="product-card" [class.product-card--oos]="product().stock <= 0">
      <div class="product-card__media">
        <a [routerLink]="['/products', product().slug]" class="product-card__image-link">
          <img
            [src]="product().images[0]"
            [alt]="product().name"
            appImageFallback
            loading="lazy"
            class="product-card__img"
          />
        </a>

        <div class="product-card__badges">
          @if (discountPct() > 0) {
            <span class="pill pill--accent">-{{ discountPct() }}%</span>
          }
          @if (product().tags.includes('new-arrival')) {
            <span class="pill pill--navy">New</span>
          }
          @if (product().stock <= 0) {
            <span class="pill pill--muted">Out of Stock</span>
          }
        </div>

        <button
          type="button"
          class="product-card__wish"
          [class.active]="isWishlisted()"
          [attr.aria-pressed]="isWishlisted()"
          [attr.aria-label]="isWishlisted() ? 'Remove from wishlist' : 'Add to wishlist'"
          (click)="toggleWishlist()"
        >
          <lucide-icon [img]="Heart" [size]="18" />
        </button>
      </div>

      <div class="product-card__body">
        <div class="product-card__meta">
          <span class="product-card__brand">{{ product().brand }}</span>
          <app-rating-stars
            [rating]="product().rating"
            [reviewCount]="product().reviewCount"
            [size]="13"
          />
        </div>

        <h3 class="product-card__title">
          <a [routerLink]="['/products', product().slug]">{{ product().name }}</a>
        </h3>

        <p class="product-card__desc">{{ product().shortDescription }}</p>

        <div class="product-card__footer">
          <div class="product-card__price-group">
            <span class="product-card__price">{{ effectivePrice() | currencyFormat }}</span>
            @if (discountPct() > 0) {
              <span class="product-card__compare">{{ product().price | currencyFormat }}</span>
            }
          </div>

          <button
            type="button"
            class="btn btn--primary btn--sm"
            [disabled]="product().stock <= 0"
            (click)="addToCart()"
          >
            <lucide-icon [img]="ShoppingCart" [size]="15" aria-hidden="true" />
            {{ product().stock > 0 ? 'Add' : 'Sold Out' }}
          </button>
        </div>
      </div>
    </article>
  `,
  styles: `
    @use 'mixins' as *;

    .product-card {
      @include card-surface;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      transition: transform var(--transition-base), box-shadow var(--transition-base);

      &:hover {
        transform: translateY(-3px);
        box-shadow: var(--shadow-md);

        .product-card__img {
          transform: scale(1.04);
        }
      }

      &--oos {
        .product-card__img {
          opacity: 0.7;
          filter: grayscale(25%);
        }
      }

      &__media {
        position: relative;
        aspect-ratio: 4 / 3;
        background: var(--color-surface-subtle);
        overflow: hidden;
      }

      &__image-link {
        display: block;
        width: 100%;
        height: 100%;
      }

      &__img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        transition: transform var(--transition-slow);
      }

      &__badges {
        position: absolute;
        top: var(--space-3);
        left: var(--space-3);
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }

      &__wish {
        position: absolute;
        top: var(--space-3);
        right: var(--space-3);
        display: grid;
        place-items: center;
        width: 36px;
        height: 36px;
        border: 0;
        border-radius: var(--radius-full);
        background: rgba(255, 255, 255, 0.92);
        color: var(--color-text-secondary);
        box-shadow: var(--shadow-xs);
        transition: all var(--transition-fast);

        &:hover {
          background: var(--color-surface);
          color: var(--color-danger-600);
          transform: scale(1.06);
        }

        &.active {
          color: var(--color-danger-600);
          lucide-icon {
            fill: currentColor;
          }
        }
      }

      &__body {
        display: flex;
        flex-direction: column;
        flex: 1;
        padding: var(--space-4);
        gap: var(--space-2);
      }

      &__meta {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--space-2);
      }

      &__brand {
        font-size: var(--text-xs);
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        color: var(--color-text-muted);
      }

      &__title {
        font-size: var(--text-base);
        line-height: var(--leading-snug);
        @include line-clamp(2);

        a:hover {
          color: var(--color-accent-600);
        }
      }

      &__desc {
        font-size: var(--text-xs);
        color: var(--color-text-secondary);
        @include line-clamp(2);
      }

      &__footer {
        margin-top: auto;
        padding-top: var(--space-3);
        border-top: 1px solid var(--color-border);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--space-3);
      }

      &__price-group {
        display: flex;
        align-items: baseline;
        gap: var(--space-2);
      }

      &__price {
        font-family: var(--font-display);
        font-size: var(--text-lg);
        font-weight: 700;
        color: var(--color-primary-900);
      }

      &__compare {
        font-size: var(--text-xs);
        color: var(--color-text-muted);
        text-decoration: line-through;
      }
    }

    .pill {
      display: inline-flex;
      align-items: center;
      padding: 3px 8px;
      border-radius: var(--radius-full);
      font-size: 11px;
      font-weight: 700;

      &--accent {
        background: var(--color-accent-500);
        color: var(--color-text-inverse);
      }
      &--navy {
        background: var(--color-primary-900);
        color: var(--color-text-inverse);
      }
      &--muted {
        background: rgba(15, 23, 42, 0.8);
        color: var(--color-text-inverse);
      }
    }
  `,
})
export class ProductCardComponent {
  private readonly cartStore = inject(CartStore);
  private readonly wishlistStore = inject(WishlistStore);

  readonly product = input.required<Product>();

  protected readonly effectivePrice = computed(() => getEffectiveUnitPrice(this.product()));
  protected readonly discountPct = computed(() => getDiscountPercentage(this.product()));
  protected readonly isWishlisted = computed(() =>
    this.wishlistStore.isInWishlist(this.product().id),
  );

  protected readonly Heart = Heart;
  protected readonly ShoppingCart = ShoppingCart;

  protected toggleWishlist(): void {
    this.wishlistStore.toggle(this.product());
  }

  protected addToCart(): void {
    const prod = this.product();
    this.cartStore.addItem(prod, 1, {
      size: prod.variants?.sizes?.[0],
      color: prod.variants?.colors?.[0]?.name,
    });
  }
}
