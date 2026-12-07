import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule, Search } from 'lucide-angular';
import { CurrencyFormatPipe } from '../../shared/pipes/currency-format.pipe';
import { AdminStore } from '../../state/admin.store';

@Component({
  selector: 'app-admin-customers',
  standalone: true,
  imports: [DatePipe, FormsModule, LucideAngularModule, CurrencyFormatPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="admin-page">
      <div class="admin-page__head">
        <div>
          <h1>Customers Directory</h1>
          <p>{{ customerRows().length }} registered account(s)</p>
        </div>
      </div>

      <div class="card toolbar">
        <div class="search-box">
          <lucide-icon [img]="Search" [size]="16" class="search-box__icon" aria-hidden="true" />
          <label for="cust-search" class="sr-only">Search customers</label>
          <input
            id="cust-search"
            type="search"
            class="form-field__input search-box__input"
            placeholder="Search by name or email..."
            [ngModel]="query()"
            (ngModelChange)="query.set($event)"
          />
        </div>
      </div>

      <div class="card table-card">
        <div class="table-scroll">
          <table class="data-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Role</th>
                <th>Joined</th>
                <th>Orders</th>
                <th>Total Spend</th>
              </tr>
            </thead>
            <tbody>
              @for (row of customerRows(); track row.user.id) {
                <tr>
                  <td>
                    <strong>{{ row.user.firstName }} {{ row.user.lastName }}</strong>
                    <span class="sub-text">{{ row.user.email }}</span>
                  </td>
                  <td>
                    <span class="role-pill" [class.admin]="row.user.role === 'admin'">
                      {{ row.user.role }}
                    </span>
                  </td>
                  <td>{{ row.user.createdAt | date: 'mediumDate' }}</td>
                  <td>{{ row.orderCount }}</td>
                  <td><strong>{{ row.totalSpend | currencyFormat }}</strong></td>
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
    .toolbar { padding: var(--space-4); }
    .search-box {
      position: relative; max-width: 380px;
      &__icon { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: var(--color-text-muted); }
      &__input { padding-left: 36px; }
    }
    .table-card { overflow: hidden; }
    .table-scroll { overflow-x: auto; }
    .data-table {
      width: 100%; border-collapse: collapse; font-size: var(--text-sm);
      th, td { padding: 0.85rem 1rem; text-align: left; border-bottom: 1px solid var(--color-border); }
      th { font-size: var(--text-xs); text-transform: uppercase; color: var(--color-text-muted); background: var(--color-bg); }
    }
    .sub-text { display: block; font-size: var(--text-xs); color: var(--color-text-muted); }
    .role-pill {
      padding: 3px 10px; border-radius: var(--radius-full); font-size: 11px; font-weight: 700;
      text-transform: capitalize; background: var(--color-surface-subtle); color: var(--color-text-secondary);
      &.admin { background: var(--color-primary-50); color: var(--color-primary-900); }
    }
  `,
})
export class AdminCustomersComponent implements OnInit {
  protected readonly adminStore = inject(AdminStore);
  protected readonly query = signal('');
  protected readonly Search = Search;

  protected readonly customerRows = computed(() => {
    const q = this.query().trim().toLowerCase();
    const orders = this.adminStore.orders();

    return this.adminStore
      .users()
      .filter((u) => {
        if (!q) return true;
        return (
          `${u.firstName} ${u.lastName}`.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q)
        );
      })
      .map((user) => {
        const userOrders = orders.filter(
          (o) => o.userId === user.id || o.customerEmail.toLowerCase() === user.email.toLowerCase(),
        );
        const totalSpend = userOrders
          .filter((o) => o.status !== 'cancelled')
          .reduce((sum, o) => sum + o.total, 0);
        return {
          user,
          orderCount: userOrders.length,
          totalSpend,
        };
      });
  });

  ngOnInit(): void {
    if (this.adminStore.users().length === 0) {
      void this.adminStore.loadDashboardData();
    }
  }
}
