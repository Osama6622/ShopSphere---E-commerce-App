import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { OrderStatus } from '../../core/models';
import { CurrencyFormatPipe } from '../../shared/pipes/currency-format.pipe';
import { AdminStore } from '../../state/admin.store';

@Component({
  selector: 'app-admin-orders',
  standalone: true,
  imports: [DatePipe, FormsModule, CurrencyFormatPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="admin-page">
      <div class="admin-page__head">
        <div>
          <h1>Orders Management</h1>
          <p>{{ filteredOrders().length }} order(s) matching filter</p>
        </div>
      </div>

      <div class="status-tabs" role="tablist" aria-label="Filter orders by status">
        @for (tab of statusTabs; track tab) {
          <button
            type="button"
            role="tab"
            class="tab-btn"
            [class.active]="statusFilter() === tab"
            [attr.aria-selected]="statusFilter() === tab"
            (click)="statusFilter.set(tab)"
          >
            {{ tab }}
          </button>
        }
      </div>

      <div class="card table-card">
        <div class="table-scroll">
          <table class="data-table">
            <thead>
              <tr>
                <th>Order #</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Items</th>
                <th>Total</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              @for (order of filteredOrders(); track order.id) {
                <tr>
                  <td><strong>{{ order.orderNumber }}</strong></td>
                  <td>
                    <strong>{{ order.customerName }}</strong>
                    <span class="sub-text">{{ order.customerEmail }}</span>
                  </td>
                  <td>{{ order.createdAt | date: 'mediumDate' }}</td>
                  <td>{{ order.items.length }} item(s)</td>
                  <td><strong>{{ order.total | currencyFormat }}</strong></td>
                  <td>
                    <label [attr.for]="'status-' + order.id" class="sr-only">Order status</label>
                    <select
                      [id]="'status-' + order.id"
                      class="status-select"
                      [class]="'status-select--' + order.status"
                      [ngModel]="order.status"
                      (ngModelChange)="onStatusChange(order.id, $event)"
                    >
                      @for (status of orderStatuses; track status) {
                        <option [value]="status">{{ status }}</option>
                      }
                    </select>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `,
  styles: `
    .admin-page { display: flex; flex-direction: column; gap: var(--space-5); }
    .admin-page__head {
      h1 { font-size: var(--text-2xl); color: var(--color-primary-900); }
      p { font-size: var(--text-sm); color: var(--color-text-secondary); margin-top: 2px; }
    }
    .status-tabs { display: flex; flex-wrap: wrap; gap: var(--space-2); }
    .tab-btn {
      padding: 0.45rem 0.9rem; border: 1px solid var(--color-border-strong);
      border-radius: var(--radius-full); background: var(--color-surface);
      font-size: var(--text-xs); font-weight: 600; text-transform: capitalize;
      color: var(--color-text-secondary);

      &.active {
        background: var(--color-primary-900);
        border-color: var(--color-primary-900);
        color: var(--color-text-inverse);
      }
    }
    .table-card { overflow: hidden; }
    .table-scroll { overflow-x: auto; }
    .data-table {
      width: 100%; border-collapse: collapse; font-size: var(--text-sm);
      th, td { padding: 0.85rem 1rem; text-align: left; border-bottom: 1px solid var(--color-border); }
      th { font-size: var(--text-xs); text-transform: uppercase; color: var(--color-text-muted); background: var(--color-bg); }
    }
    .sub-text { display: block; font-size: var(--text-xs); color: var(--color-text-muted); }
    .status-select {
      padding: 0.35rem 0.65rem; border-radius: var(--radius-md); border: 1px solid var(--color-border-strong);
      font-size: var(--text-xs); font-weight: 700; text-transform: capitalize; background: var(--color-surface);

      &--delivered { background: var(--color-success-50); color: var(--color-success-700); border-color: #a7f3d0; }
      &--shipped { background: var(--color-info-50); color: var(--color-info-600); border-color: #bfdbfe; }
      &--processing { background: var(--color-warning-50); color: var(--color-warning-700); border-color: #fde68a; }
      &--cancelled { background: var(--color-danger-50); color: var(--color-danger-700); border-color: #fecaca; }
    }
  `,
})
export class AdminOrdersComponent implements OnInit {
  protected readonly adminStore = inject(AdminStore);

  protected readonly statusTabs: ('all' | OrderStatus)[] = [
    'all',
    'pending',
    'processing',
    'shipped',
    'delivered',
    'cancelled',
  ];
  protected readonly orderStatuses: OrderStatus[] = [
    'pending',
    'processing',
    'shipped',
    'delivered',
    'cancelled',
  ];
  protected readonly statusFilter = signal<'all' | OrderStatus>('all');

  protected readonly filteredOrders = computed(() => {
    const filter = this.statusFilter();
    const list = this.adminStore.orders();
    return filter === 'all' ? list : list.filter((o) => o.status === filter);
  });

  ngOnInit(): void {
    if (this.adminStore.orders().length === 0) {
      void this.adminStore.loadDashboardData();
    }
  }

  protected onStatusChange(orderId: string, status: string): void {
    void this.adminStore.updateOrderStatus(orderId, status as OrderStatus);
  }
}
