import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer class="site-footer">
      <div class="container site-footer__grid">
        <div class="site-footer__brand">
          <a routerLink="/" class="footer-logo">
            <span class="footer-logo__mark" aria-hidden="true">S</span>
            <span class="footer-logo__text">Shop<span>Sphere</span></span>
          </a>
          <p class="site-footer__desc">
            Curated electronics, modern apparel, and architectural home essentials engineered for
            everyday longevity.
          </p>
        </div>

        <div>
          <h3 class="site-footer__heading">Shop</h3>
          <ul class="site-footer__list">
            <li><a routerLink="/products">All Products</a></li>
            <li><a routerLink="/products" [queryParams]="{ tag: 'bestseller' }">Best Sellers</a></li>
            <li><a routerLink="/products" [queryParams]="{ tag: 'new-arrival' }">New Arrivals</a></li>
            <li><a routerLink="/products" [queryParams]="{ tag: 'special-offer' }">Special Offers</a></li>
          </ul>
        </div>

        <div>
          <h3 class="site-footer__heading">Account</h3>
          <ul class="site-footer__list">
            <li><a routerLink="/profile">My Profile</a></li>
            <li><a routerLink="/orders">Order History</a></li>
            <li><a routerLink="/wishlist">Wishlist</a></li>
            <li><a routerLink="/cart">Shopping Cart</a></li>
          </ul>
        </div>

        <div>
          <h3 class="site-footer__heading">Platform</h3>
          <ul class="site-footer__list">
            <li><a routerLink="/admin">Admin Dashboard</a></li>
            <li><a routerLink="/auth/login">Sign In</a></li>
            <li><a routerLink="/auth/register">Create Account</a></li>
          </ul>
        </div>
      </div>

      <div class="site-footer__bottom">
        <div class="container site-footer__bottom-inner">
          <p>© {{ year }} ShopSphere. Built with Angular 22 & Signals.</p>
          <p>Demo storefront — simulated authentication & payments.</p>
        </div>
      </div>
    </footer>
  `,
  styles: `
    .site-footer {
      background: var(--color-primary-950);
      color: var(--color-primary-100);
      margin-top: var(--space-16);

      &__grid {
        display: grid;
        grid-template-columns: 1fr;
        gap: var(--space-8);
        padding-block: var(--space-12);

        @media (min-width: 768px) {
          grid-template-columns: 2fr 1fr 1fr 1fr;
        }
      }

      &__desc {
        margin-top: var(--space-4);
        max-width: 320px;
        font-size: var(--text-sm);
        color: #94a3b8;
        line-height: var(--leading-relaxed);
      }

      &__heading {
        font-size: var(--text-sm);
        font-weight: 700;
        color: var(--color-text-inverse);
        margin-bottom: var(--space-4);
      }

      &__list {
        list-style: none;
        margin: 0;
        padding: 0;
        display: flex;
        flex-direction: column;
        gap: var(--space-2);
        font-size: var(--text-sm);
        color: #94a3b8;

        a:hover {
          color: var(--color-accent-400);
        }
      }

      &__bottom {
        border-top: 1px solid rgba(255, 255, 255, 0.08);
        padding-block: var(--space-5);
        font-size: var(--text-xs);
        color: #94a3b8;
      }

      &__bottom-inner {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        gap: var(--space-3);
      }
    }

    .footer-logo {
      display: inline-flex;
      align-items: center;
      gap: var(--space-2);

      &__mark {
        display: grid;
        place-items: center;
        width: 34px;
        height: 34px;
        border-radius: var(--radius-md);
        background: var(--color-accent-500);
        color: var(--color-text-inverse);
        font-family: var(--font-display);
        font-weight: 800;
      }

      &__text {
        font-family: var(--font-display);
        font-size: var(--text-xl);
        font-weight: 800;
        color: var(--color-text-inverse);
        span { color: var(--color-accent-400); }
      }
    }
  `,
})
export class FooterComponent {
  protected readonly year = new Date().getFullYear();
}
