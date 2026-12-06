import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="container page-section not-found">
      <p class="not-found__code">404</p>
      <h1>Page not found</h1>
      <p class="not-found__text">
        The page you are looking for doesn't exist or has been moved.
      </p>
      <div class="not-found__actions">
        <a routerLink="/" class="btn btn--primary">Back to Home</a>
        <a routerLink="/products" class="btn btn--outline">Browse Catalog</a>
      </div>
    </section>
  `,
  styles: `
    .not-found {
      text-align: center;
      padding-block: var(--space-16);

      &__code {
        font-family: var(--font-display);
        font-size: 4rem;
        font-weight: 800;
        color: var(--color-accent-500);
        line-height: 1;
        margin-bottom: var(--space-3);
      }

      &__text {
        margin-top: var(--space-3);
        color: var(--color-text-secondary);
      }

      &__actions {
        margin-top: var(--space-6);
        display: flex;
        justify-content: center;
        gap: var(--space-3);
      }
    }
  `,
})
export class NotFoundComponent {}
