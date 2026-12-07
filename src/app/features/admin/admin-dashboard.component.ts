import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  LucideAngularModule,
  DollarSign,
  ShoppingBag,
  TrendingUp,
  Users,
  AlertTriangle,
} from 'lucide-angular';
import { OrderStatus } from '../../core/models';
import { CurrencyFormatPipe } from '../../shared/pipes/currency-format.pipe';
import { AdminStore } from '../../state/admin.store';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [DatePipe, RouterLink, LucideAngularModule, CurrencyFormatPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="dash">
      <div class="dash__head">
        <div>
          <h1>Dashboard Overview</h1>
          <p>Live store performance, revenue analytics, and fulfillment alerts.</p>
        </div>
        <a routerLink="/admin/products" class="btn btn--accent">Manage Catalog</a>
      </div>

      <!-- KPI Cards -->
      <div class="kpi-grid">
        <article class="card kpi-card">
          <div class="kpi-card__top">
            <span>Total Revenue</span>
            <lucide-icon [img]="DollarSign" [size]="18" class="kpi-icon kpi-icon--navy" aria-hidden="true" />
          </div>
          <strong class="kpi-card__val">{{ adminStore.totalRevenue() | currencyFormat }}</strong>
          <span class="kpi-card__sub">Excluding cancelled orders</span>
        </article>

        <article class="card kpi-card">
          <div class="kpi-card__top">
            <span>Total Orders</span>
            <lucide-icon [img]="ShoppingBag" [size]="18" class="kpi-icon kpi-icon--accent" aria-hidden="true" />
          </div>
          <strong class="kpi-card__val">{{ adminStore.totalOrders() }}</strong>
          <span class="kpi-card__sub">Across all fulfillment stages</span>
        </article>

        <article class="card kpi-card">
          <div class="kpi-card__top">
            <span>Avg. Order Value</span>
            <lucide-icon [img]="TrendingUp" [size]="18" class="kpi-icon kpi-icon--success" aria-hidden="true" />
          </div>
          <strong class="kpi-card__val">{{ adminStore.averageOrderValue() | currencyFormat }}</strong>
          <span class="kpi-card__sub">Per completed order</span>
        </article>

        <article class="card kpi-card">
          <div class="kpi-card__top">
            <span>Registered Customers</span>
            <lucide-icon [img]="Users" [size]="18" class="kpi-icon kpi-icon--navy" aria-hidden="true" />
          </div>
          <strong class="kpi-card__val">{{ adminStore.customerCount() }}</strong>
          <span class="kpi-card__sub">{{ adminStore.products().length }} active catalog SKUs</span>
        </article>
      </div>

      <!-- Charts Grid -->
      <div class="charts-grid">
        <!-- Responsive SVG Revenue Bar Chart -->
        <section class="card panel" aria-label="Monthly revenue chart">
          <div class="panel__head">
            <div>
              <h2>Monthly Revenue</h2>
              <p>6-month gross sales trajectory (USD)</p>
            </div>
          </div>

          <div class="svg-chart-wrap">
            <svg viewBox="0 0 600 240" class="revenue-svg" role="img" aria-label="Monthly revenue bar chart">
              @for (line of [0, 1, 2, 3]; track line) {
                <line
                  x1="40"
                  [attr.y1]="30 + line * 50"
                  x2="580"
                  [attr.y2]="30 + line * 50"
                  stroke="#E2E8F0"
                  stroke-dasharray="4 4"
                />
              }

              @for (bar of chartBars(); track bar.label; let i = $index) {
                <g class="bar-group">
                  <rect
                    [attr.x]="62 + i * 86"
                    [attr.y]="bar.y"
                    width="48"
                    [attr.height]="bar.height"
                    rx="6"
                    [attr.fill]="i === chartBars().length - 1 ? '#F97316' : '#172554'"
                  />
                  <text
                    [attr.x]="86 + i * 86"
                    [attr.y]="bar.y - 8"
                    text-anchor="middle"
                    class="bar-val"
                  >
                    {{ bar.shortValue }}
                  </text>
                  <text
                    [attr.x]="86 + i * 86"
                    y="222"
                    text-anchor="middle"
                    class="bar-label"
                  >
                    {{ bar.label }}
                  </text>
                </g>
              }
            </svg>
          </div>
        </section>

        <!-- Order Status Breakdown -->
        <section class="card panel">
          <div class="panel__head">
            <div>
              <h2>Orders by Status</h2>
              <p>Current fulfillment distribution</p>
            </div>
          </div>

          <div class="status-bars">
            @for (row of statusRows(); track row.status) {
              <div class="status-bar-row">
                <div class="status-bar-row__meta">
                  <span class="status-name">{{ row.status }}</span>
                  <strong>{{ row.count }} ({{ row.pct }}%)</strong>
                </div>
                <div class="status-track">
                  <div
                    class="status-fill"
                    [class]="'status-fill--' + row.status"
                    [style.width.%]="row.pct"
                  ></div>
                </div>
              </div>
            }
          </div>
        </section>
      </div>

      <!-- Recent Orders & Low Stock -->
      <div class="bottom-grid">
        <section class="card panel">
          <div class="panel__head">
            <h2>Recent Orders</h2>
            <a routerLink="/admin/orders" class="btn btn--ghost btn--sm">View all</a>
          </div>
          <div class="table-scroll">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Order #</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                @for (order of adminStore.orders().slice(0, 5); track order.id) {
                  <tr>
                    <td><strong>{{ order.orderNumber }}</strong></td>
                    <td>{{ order.customerName }}</td>
                    <td>{{ order.createdAt | date: 'mediumDate' }}</td>
                    <td>
                      <span class="status-pill" [class]="'status-pill--' + order.status">
                        {{ order.status }}
                      </span>
                    </td>
                    <td><strong>{{ order.total | currencyFormat }}</strong></td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </section>

        <section class="card panel">
          <div class="panel__head">
            <h2>Low-Stock Alerts</h2>
            <a routerLink="/admin/products" class="btn btn--ghost btn--sm">Restock</a>
          </div>
          <div class="stock-list">
            @for (prod of adminStore.lowStockProducts().slice(0, 5); track prod.id) {
              <div class="stock-row">
                <div>
                  <strong>{{ prod.name }}</strong>
                  <span>SKU: {{ prod.sku }}</span>
                </div>
                <span class="stock-tag" [class.stock-tag--zero]="prod.stock === 0">
                  <lucide-icon [img]="AlertTriangle" [size]="13" aria-hidden="true" />
                  {{ prod.stock === 0 ? 'Out of stock' : prod.stock + ' left' }}
                </span>
              </div>
            }
          </div>
        </section>
      </div>
    </div>
  `,
  styles: `
    @use 'mixins' as *;

    .dash {
      display: flex;
      flex-direction: column;
      gap: var(--space-6);

      &__head {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        align-items: center;
        gap: var(--space-4);

        h1 { font-size: var(--text-2xl); color: var(--color-primary-900); }
        p { font-size: var(--text-sm); color: var(--color-text-secondary); margin-top: 2px; }
      }
    }

    .kpi-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: var(--space-4);

      @include sm { grid-template-columns: repeat(2, 1fr); }
      @include xl { grid-template-columns: repeat(4, 1fr); }
    }

    .kpi-card {
      padding: var(--space-5);
      display: flex;
      flex-direction: column;
      gap: var(--space-2);

      &__top {
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: var(--text-xs);
        font-weight: 600;
        color: var(--color-text-secondary);
      }

      &__val {
        font-family: var(--font-display);
        font-size: var(--text-2xl);
        color: var(--color-primary-900);
      }

      &__sub { font-size: var(--text-xs); color: var(--color-text-muted); }
    }

    .kpi-icon {
      &--navy { color: var(--color-primary-900); }
      &--accent { color: var(--color-accent-500); }
      &--success { color: var(--color-success-600); }
    }

    .charts-grid,
    .bottom-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: var(--space-6);

      @include xl {
        grid-template-columns: 1.5fr 1fr;
      }
    }

    .panel {
      padding: var(--space-5);

      &__head {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: var(--space-4);

        h2 { font-size: var(--text-lg); color: var(--color-primary-900); }
        p { font-size: var(--text-xs); color: var(--color-text-muted); margin-top: 2px; }
      }
    }

    .svg-chart-wrap { width: 100%; overflow-x: auto; }
    .revenue-svg { width: 100%; height: auto; min-width: 440px; }
    .bar-val { font-size: 11px; font-weight: 700; fill: #0f172a; }
    .bar-label { font-size: 12px; font-weight: 600; fill: #64748b; }

    .status-bars { display: flex; flex-direction: column; gap: var(--space-4); }

    .status-bar-row {
      &__meta {
        display: flex;
        justify-content: space-between;
        font-size: var(--text-xs);
        margin-bottom: 6px;
      }
    }

    .status-name { text-transform: capitalize; font-weight: 600; color: var(--color-text-secondary); }
    .status-track { height: 10px; background: var(--color-surface-subtle); border-radius: var(--radius-full); overflow: hidden; }
    .status-fill {
      height: 100%;
      border-radius: var(--radius-full);
      background: var(--color-primary-900);

      &--delivered { background: var(--color-success-600); }
      &--shipped { background: var(--color-info-600); }
      &--processing { background: var(--color-warning-600); }
      &--pending { background: var(--color-accent-500); }
      &--cancelled { background: var(--color-danger-600); }
    }

    .table-scroll { overflow-x: auto; }
    .data-table {
      width: 100%;
      border-collapse: collapse;
      font-size: var(--text-sm);

      th, td {
        padding: 0.7rem 0.75rem;
        text-align: left;
        border-bottom: 1px solid var(--color-border);
      }

      th {
        font-size: var(--text-xs);
        text-transform: uppercase;
        letter-spacing: 0.04em;
        color: var(--color-text-muted);
      }
    }

    .status-pill {
      padding: 2px 10px;
      border-radius: var(--radius-full);
      font-size: 11px;
      font-weight: 700;
      text-transform: capitalize;
      background: var(--color-surface-subtle);

      &--delivered { background: var(--color-success-50); color: var(--color-success-700); }
      &--shipped { background: var(--color-info-50); color: var(--color-info-600); }
      &--processing { background: var(--color-warning-50); color: var(--color-warning-700); }
      &--cancelled { background: var(--color-danger-50); color: var(--color-danger-700); }
    }

    .stock-list { display: flex; flex-direction: column; gap: var(--space-3); }
    .stock-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: var(--space-3);
      padding-bottom: var(--space-3);
      border-bottom: 1px solid var(--color-border);

      &:last-child { border-bottom: 0; padding-bottom: 0; }
      strong { display: block; font-size: var(--text-sm); }
      span { font-size: var(--text-xs); color: var(--color-text-muted); }
    }

    .stock-tag {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 3px 10px;
      border-radius: var(--radius-full);
      background: var(--color-warning-50);
      color: var(--color-warning-700);
      font-size: 11px;
      font-weight: 700;
      white-space: nowrap;

      &--zero { background: var(--color-danger-50); color: var(--color-danger-700); }
    }
  `,
})
export class AdminDashboardComponent implements OnInit {
  protected readonly adminStore = inject(AdminStore);

  protected readonly DollarSign = DollarSign;
  protected readonly ShoppingBag = ShoppingBag;
  protected readonly TrendingUp = TrendingUp;
  protected readonly Users = Users;
  protected readonly AlertTriangle = AlertTriangle;

  protected readonly chartBars = computed(() => {
    const points = this.adminStore.monthlyRevenue();
    const max = Math.max(...points.map((p) => p.revenue), 1);
    const chartBottom = 200;
    const maxHeight = 155;

    return points.map((p) => {
      const height = Math.max(12, Math.round((p.revenue / max) * maxHeight));
      return {
        label: p.label,
        y: chartBottom - height,
        height,
        shortValue: `$${(p.revenue / 1000).toFixed(1)}k`,
      };
    });
  });

  protected readonly statusRows = computed(() => {
    const counts = this.adminStore.orderStatusCounts();
    const total = Math.max(this.adminStore.totalOrders(), 1);
    const statuses: OrderStatus[] = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
    return statuses.map((status) => ({
      status,
      count: counts[status],
      pct: Math.round((counts[status] / total) * 100),
    }));
  });

  ngOnInit(): void {
    void this.adminStore.loadDashboardData();
  }
}
