import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BreadcrumbsComponent } from '../../shared/components/breadcrumbs/breadcrumbs.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { SkeletonLoaderComponent } from '../../shared/components/skeleton-loader/skeleton-loader.component';
import { CurrencyFormatPipe } from '../../shared/pipes/currency-format.pipe';
import { OrdersStore } from '../../state/orders.store';

@Component({
  selector: 'app-orders-page',
  standalone: true,
  imports: [
    DatePipe,
    RouterLink,
    CurrencyFormatPipe,
    BreadcrumbsComponent,
    EmptyStateComponent,
    SkeletonLoaderComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="container page-section">
      <app-breadcrumbs
        [items]="[
          { label: 'Home', link: '/' },
          { label: 'Profile', link: '/profile' },
          { label: 'Orders' },
        ]"
      />

      <div class="section-header">
        <div>
          <h1 class="section-header__title">Order History</h1>
          <p class="section-header__subtitle">Track deliveries and review past purchases.</p>
        </div>
      </div>

      @if (ordersStore.loading()) {
        <app-skeleton-loader variant="lines" [count]="5" />
      } @else if (ordersStore.orders().length === 0) {
        <app-empty-state
          title="No orders found"
          description="You haven't placed any orders yet."
          actionLabel="Explore Catalog"
          actionLink="/products"
        />
      } @else {
        <div class="orders-grid">
          @for (order of ordersStore.orders(); track order.id) {
            <article class="card order-card">
              <div class="order-card__head">
                <div>
                  <span class="order-card__num">{{ order.orderNumber }}</span>
                  <span class="order-card__date">Placed {{ order.createdAt | date: 'mediumDate' }}</span>
                </div>
                <span class="status-pill" [class]="'status-pill--' + order.status">{{ order.status }}</span>
              </div>
              <p class="order-card__items">
                {{ order.items.length }} item(s) · Ship to {{ order.shippingAddress.city }},
                {{ order.shippingAddress.state }}
              </p>
              <div class="order-card__foot">
                <strong class="order-card__total">{{ order.total | currencyFormat }}</strong>
                <a [routerLink]="['/orders', order.id]" class="btn btn--outline btn--sm">View Details</a>
              </div>
            </article>
          }
        </div>
      }
    </section>
  `,
  styles: `
    .orders-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: var(--space-4);
    }

    .order-card {
      padding: var(--space-5);
      display: flex;
      flex-direction: column;
      gap: var(--space-3);

      &__head {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }

      &__num {
        font-family: var(--font-display);
        font-weight: 700;
        color: var(--color-primary-900);
        margin-right: var(--space-3);
      }

      &__date { font-size: var(--text-xs); color: var(--color-text-muted); }
      &__items { font-size: var(--text-sm); color: var(--color-text-secondary); }

      &__foot {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding-top: var(--space-3);
        border-top: 1px solid var(--color-border);
      }

      &__total {
        font-family: var(--font-display);
        font-size: var(--text-lg);
        color: var(--color-primary-900);
      }
    }

    .status-pill {
      padding: 3px 10px;
      border-radius: var(--radius-full);
      font-size: var(--text-xs);
      font-weight: 700;
      text-transform: capitalize;
      background: var(--color-surface-subtle);

      &--delivered { background: var(--color-success-50); color: var(--color-success-700); }
      &--shipped { background: var(--color-info-50); color: var(--color-info-600); }
      &--processing { background: var(--color-warning-50); color: var(--color-warning-700); }
      &--cancelled { background: var(--color-danger-50); color: var(--color-danger-700); }
    }
  `,
})
export class OrdersPageComponent implements OnInit {
  protected readonly ordersStore = inject(OrdersStore);

  ngOnInit(): void {
    void this.ordersStore.loadUserOrders();
  }
}
