import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Order } from '../../core/models';
import { BreadcrumbsComponent } from '../../shared/components/breadcrumbs/breadcrumbs.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { SkeletonLoaderComponent } from '../../shared/components/skeleton-loader/skeleton-loader.component';
import { ImageFallbackDirective } from '../../shared/directives/image-fallback.directive';
import { CurrencyFormatPipe } from '../../shared/pipes/currency-format.pipe';
import { OrdersStore } from '../../state/orders.store';

@Component({
  selector: 'app-order-details-page',
  standalone: true,
  imports: [
    DatePipe,
    RouterLink,
    CurrencyFormatPipe,
    ImageFallbackDirective,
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
          { label: 'Orders', link: '/orders' },
          { label: order()?.orderNumber ?? 'Order Details' },
        ]"
      />

      @if (loading()) {
        <app-skeleton-loader variant="lines" [count]="6" />
      } @else if (!order()) {
        <app-empty-state
          title="Order not found"
          description="We could not locate this order in your history."
          actionLabel="Back to Orders"
          actionLink="/orders"
        />
      } @else {
        @let o = order()!;
        <div class="order-head">
          <div>
            <h1>Order {{ o.orderNumber }}</h1>
            <p class="order-date">Placed on {{ o.createdAt | date: 'medium' }}</p>
          </div>
          <span class="status-pill" [class]="'status-pill--' + o.status">{{ o.status }}</span>
        </div>

        <div class="detail-grid">
          <div class="card detail-panel">
            <h2>Items</h2>
            <div class="items-list">
              @for (item of o.items; track item.sku + item.productName) {
                <div class="item-row">
                  <img [src]="item.productImage" [alt]="item.productName" appImageFallback />
                  <div class="item-row__body">
                    <strong>{{ item.productName }}</strong>
                    <span>SKU: {{ item.sku }} · Qty: {{ item.quantity }} × {{ item.unitPrice | currencyFormat }}</span>
                  </div>
                  <strong>{{ item.lineTotal | currencyFormat }}</strong>
                </div>
              }
            </div>
          </div>

          <div class="side-stack">
            <div class="card detail-panel">
              <h2>Shipping Address</h2>
              <p>{{ o.shippingAddress.fullName }}</p>
              <p>{{ o.shippingAddress.street }} {{ o.shippingAddress.apartment }}</p>
              <p>{{ o.shippingAddress.city }}, {{ o.shippingAddress.state }} {{ o.shippingAddress.postalCode }}</p>
              <p>{{ o.shippingAddress.phone }}</p>
            </div>

            <div class="card detail-panel">
              <h2>Payment Summary</h2>
              <dl class="totals">
                <div><dt>Subtotal</dt><dd>{{ o.subtotal | currencyFormat }}</dd></div>
                @if (o.discount > 0) {
                  <div class="disc"><dt>Discount</dt><dd>-{{ o.discount | currencyFormat }}</dd></div>
                }
                <div><dt>Shipping ({{ o.deliveryMethod }})</dt><dd>{{ o.shipping === 0 ? 'Free' : (o.shipping | currencyFormat) }}</dd></div>
                <div><dt>Tax</dt><dd>{{ o.tax | currencyFormat }}</dd></div>
                <div class="grand"><dt>Total</dt><dd>{{ o.total | currencyFormat }}</dd></div>
              </dl>
            </div>

            <a routerLink="/orders" class="btn btn--outline btn--full">Back to Order History</a>
          </div>
        </div>
      }
    </section>
  `,
  styles: `
    @use 'mixins' as *;

    .order-head {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: var(--space-3);
      margin-bottom: var(--space-6);

      h1 { font-size: var(--text-2xl); color: var(--color-primary-900); }
    }

    .order-date { font-size: var(--text-sm); color: var(--color-text-secondary); margin-top: 4px; }

    .detail-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: var(--space-6);

      @include lg {
        grid-template-columns: 1.4fr 0.8fr;
        align-items: start;
      }
    }

    .side-stack { display: flex; flex-direction: column; gap: var(--space-4); }

    .detail-panel {
      padding: var(--space-5);
      h2 { font-size: var(--text-lg); color: var(--color-primary-900); margin-bottom: var(--space-4); }
      p { font-size: var(--text-sm); color: var(--color-text-secondary); margin-top: 4px; }
    }

    .items-list { display: flex; flex-direction: column; gap: var(--space-3); }

    .item-row {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      padding-bottom: var(--space-3);
      border-bottom: 1px solid var(--color-border);

      &:last-child { border-bottom: 0; padding-bottom: 0; }
      img { width: 58px; height: 58px; border-radius: var(--radius-md); object-fit: cover; }

      &__body {
        flex: 1;
        strong { display: block; font-size: var(--text-sm); }
        span { font-size: var(--text-xs); color: var(--color-text-muted); }
      }
    }

    .totals {
      margin: 0;
      display: flex;
      flex-direction: column;
      gap: var(--space-2);

      > div {
        display: flex;
        justify-content: space-between;
        font-size: var(--text-sm);
        color: var(--color-text-secondary);
        dd { margin: 0; font-weight: 600; color: var(--color-text); }
        &.disc dd { color: var(--color-success-600); }
        &.grand {
          padding-top: var(--space-3);
          border-top: 1px solid var(--color-border);
          font-weight: 700;
          color: var(--color-primary-900);
          dd { font-family: var(--font-display); font-size: var(--text-lg); color: var(--color-primary-900); }
        }
      }
    }

    .status-pill {
      padding: 5px 14px;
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
export class OrderDetailsPageComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly ordersStore = inject(OrdersStore);

  protected readonly loading = signal(true);
  protected readonly order = signal<Order | null>(null);

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      void this.load(id);
    } else {
      this.loading.set(false);
    }
  }

  private async load(id: string): Promise<void> {
    this.loading.set(true);
    const found = await this.ordersStore.getOrderById(id);
    this.order.set(found);
    this.loading.set(false);
  }
}
