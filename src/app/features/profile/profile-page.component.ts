import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  LucideAngularModule,
  User as UserIcon,
  MapPin,
  Package,
  Heart,
  LogOut,
  Plus,
  Trash2,
} from 'lucide-angular';
import { BreadcrumbsComponent } from '../../shared/components/breadcrumbs/breadcrumbs.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { CurrencyFormatPipe } from '../../shared/pipes/currency-format.pipe';
import { AuthStore } from '../../state/auth.store';
import { OrdersStore } from '../../state/orders.store';
import { ProfileStore } from '../../state/profile.store';
import { WishlistStore } from '../../state/wishlist.store';

type ProfileTab = 'info' | 'addresses' | 'orders';

@Component({
  selector: 'app-profile-page',
  standalone: true,
  imports: [
    DatePipe,
    RouterLink,
    ReactiveFormsModule,
    LucideAngularModule,
    CurrencyFormatPipe,
    BreadcrumbsComponent,
    EmptyStateComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="container page-section">
      <app-breadcrumbs [items]="[{ label: 'Home', link: '/' }, { label: 'My Profile' }]" />

      @if (authStore.user(); as user) {
        <div class="profile-layout">
          <aside class="card profile-nav">
            <div class="profile-nav__user">
              <div class="avatar">{{ user.firstName[0] }}{{ user.lastName[0] }}</div>
              <div>
                <strong>{{ user.firstName }} {{ user.lastName }}</strong>
                <span>{{ user.email }}</span>
              </div>
            </div>

            <nav class="profile-nav__links" aria-label="Account sections">
              <button
                type="button"
                class="nav-item"
                [class.active]="activeTab() === 'info'"
                (click)="activeTab.set('info')"
              >
                <lucide-icon [img]="UserIcon" [size]="17" aria-hidden="true" />
                Personal Information
              </button>
              <button
                type="button"
                class="nav-item"
                [class.active]="activeTab() === 'addresses'"
                (click)="activeTab.set('addresses')"
              >
                <lucide-icon [img]="MapPin" [size]="17" aria-hidden="true" />
                Saved Addresses ({{ user.addresses.length }})
              </button>
              <button
                type="button"
                class="nav-item"
                [class.active]="activeTab() === 'orders'"
                (click)="activeTab.set('orders')"
              >
                <lucide-icon [img]="Package" [size]="17" aria-hidden="true" />
                Order History ({{ ordersStore.orders().length }})
              </button>
              <a routerLink="/wishlist" class="nav-item">
                <lucide-icon [img]="Heart" [size]="17" aria-hidden="true" />
                My Wishlist ({{ wishlistStore.count() }})
              </a>
              <button type="button" class="nav-item nav-item--danger" (click)="signOut()">
                <lucide-icon [img]="LogOut" [size]="17" aria-hidden="true" />
                Sign Out
              </button>
            </nav>
          </aside>

          <div class="card profile-content">
            @if (activeTab() === 'info') {
              <h1 class="content-title">Personal Information</h1>
              <form [formGroup]="profileForm" (ngSubmit)="saveProfile()" class="form-grid" novalidate>
                <div class="form-field">
                  <label for="prof-first" class="form-field__label">First Name</label>
                  <input id="prof-first" type="text" formControlName="firstName" class="form-field__input" />
                </div>
                <div class="form-field">
                  <label for="prof-last" class="form-field__label">Last Name</label>
                  <input id="prof-last" type="text" formControlName="lastName" class="form-field__input" />
                </div>
                <div class="form-field">
                  <label for="prof-email" class="form-field__label">Email Address</label>
                  <input id="prof-email" type="email" [value]="user.email" disabled class="form-field__input" />
                </div>
                <div class="form-field">
                  <label for="prof-phone" class="form-field__label">Phone Number</label>
                  <input id="prof-phone" type="tel" formControlName="phone" class="form-field__input" />
                </div>
                <div class="form-grid__full">
                  <button type="submit" class="btn btn--primary" [disabled]="profileForm.invalid">
                    Save Changes
                  </button>
                </div>
              </form>
            }

            @if (activeTab() === 'addresses') {
              <div class="content-head">
                <h1 class="content-title">Saved Addresses</h1>
                <button type="button" class="btn btn--outline btn--sm" (click)="addingAddress.set(!addingAddress())">
                  <lucide-icon [img]="Plus" [size]="15" aria-hidden="true" />
                  {{ addingAddress() ? 'Cancel' : 'Add Address' }}
                </button>
              </div>

              @if (addingAddress()) {
                <form [formGroup]="addressForm" (ngSubmit)="saveAddress()" class="form-grid addr-form" novalidate>
                  <div class="form-field">
                    <label for="addr-label" class="form-field__label">Label</label>
                    <input id="addr-label" type="text" formControlName="label" placeholder="Home, Office..." class="form-field__input" />
                  </div>
                  <div class="form-field">
                    <label for="addr-name" class="form-field__label">Full Name</label>
                    <input id="addr-name" type="text" formControlName="fullName" class="form-field__input" />
                  </div>
                  <div class="form-field">
                    <label for="addr-phone" class="form-field__label">Phone</label>
                    <input id="addr-phone" type="tel" formControlName="phone" class="form-field__input" />
                  </div>
                  <div class="form-field">
                    <label for="addr-street" class="form-field__label">Street</label>
                    <input id="addr-street" type="text" formControlName="street" class="form-field__input" />
                  </div>
                  <div class="form-field">
                    <label for="addr-city" class="form-field__label">City</label>
                    <input id="addr-city" type="text" formControlName="city" class="form-field__input" />
                  </div>
                  <div class="form-field">
                    <label for="addr-state" class="form-field__label">State</label>
                    <input id="addr-state" type="text" formControlName="state" class="form-field__input" />
                  </div>
                  <div class="form-field">
                    <label for="addr-zip" class="form-field__label">Postal Code</label>
                    <input id="addr-zip" type="text" formControlName="postalCode" class="form-field__input" />
                  </div>
                  <div class="form-field">
                    <label for="addr-country" class="form-field__label">Country</label>
                    <input id="addr-country" type="text" formControlName="country" class="form-field__input" />
                  </div>
                  <div class="form-grid__full">
                    <button type="submit" class="btn btn--accent">Save Address</button>
                  </div>
                </form>
              }

              <div class="addr-grid">
                @for (addr of user.addresses; track addr.id) {
                  <article class="addr-card">
                    <div class="addr-card__top">
                      <strong>{{ addr.label }}</strong>
                      @if (addr.isDefault) {
                        <span class="default-pill">Default</span>
                      }
                    </div>
                    <p>{{ addr.fullName }}</p>
                    <p>{{ addr.street }} {{ addr.apartment }}</p>
                    <p>{{ addr.city }}, {{ addr.state }} {{ addr.postalCode }}</p>
                    <p>{{ addr.phone }}</p>
                    <div class="addr-card__actions">
                      @if (!addr.isDefault) {
                        <button type="button" class="btn btn--ghost btn--sm" (click)="profileStore.setDefaultAddress(addr.id)">
                          Set Default
                        </button>
                      }
                      <button type="button" class="btn btn--ghost btn--sm" aria-label="Delete address" (click)="profileStore.deleteAddress(addr.id)">
                        <lucide-icon [img]="Trash2" [size]="14" />
                        Remove
                      </button>
                    </div>
                  </article>
                }
              </div>
            }

            @if (activeTab() === 'orders') {
              <div class="content-head">
                <h1 class="content-title">Order History</h1>
                <a routerLink="/orders" class="btn btn--outline btn--sm">Full Orders Page</a>
              </div>

              @if (ordersStore.orders().length === 0) {
                <app-empty-state
                  title="No orders yet"
                  description="When you place an order, it will appear here with live status tracking."
                  actionLabel="Start Shopping"
                  actionLink="/products"
                />
              } @else {
                <div class="orders-list">
                  @for (order of ordersStore.orders(); track order.id) {
                    <article class="order-row">
                      <div>
                        <strong>{{ order.orderNumber }}</strong>
                        <p class="order-row__meta">
                          {{ order.createdAt | date: 'mediumDate' }} · {{ order.items.length }} item(s)
                        </p>
                      </div>
                      <span class="status-badge" [class]="'status-badge--' + order.status">
                        {{ order.status }}
                      </span>
                      <strong>{{ order.total | currencyFormat }}</strong>
                      <a [routerLink]="['/orders', order.id]" class="btn btn--outline btn--sm">Details</a>
                    </article>
                  }
                </div>
              }
            }
          </div>
        </div>
      }
    </section>
  `,
  styles: `
    @use 'mixins' as *;

    .profile-layout {
      display: grid;
      grid-template-columns: 1fr;
      gap: var(--space-6);

      @include lg {
        grid-template-columns: 280px 1fr;
        align-items: start;
      }
    }

    .profile-nav {
      padding: var(--space-5);

      &__user {
        display: flex;
        align-items: center;
        gap: var(--space-3);
        padding-bottom: var(--space-4);
        border-bottom: 1px solid var(--color-border);
        margin-bottom: var(--space-4);

        strong { display: block; font-size: var(--text-sm); }
        span { font-size: var(--text-xs); color: var(--color-text-muted); }
      }

      &__links {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
    }

    .avatar {
      display: grid;
      place-items: center;
      width: 44px;
      height: 44px;
      border-radius: var(--radius-full);
      background: var(--color-primary-900);
      color: var(--color-text-inverse);
      font-weight: 700;
      flex-shrink: 0;
    }

    .nav-item {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      width: 100%;
      padding: 0.65rem 0.8rem;
      border: 0;
      border-radius: var(--radius-md);
      background: transparent;
      font-size: var(--text-sm);
      font-weight: 500;
      color: var(--color-text-secondary);
      text-align: left;

      &:hover, &.active {
        background: var(--color-primary-50);
        color: var(--color-primary-900);
        font-weight: 600;
      }

      &--danger {
        color: var(--color-danger-600);
        &:hover { background: var(--color-danger-50); color: var(--color-danger-700); }
      }
    }

    .profile-content {
      padding: var(--space-6);
    }

    .content-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: var(--space-5);
    }

    .content-title {
      font-size: var(--text-xl);
      color: var(--color-primary-900);
      margin-bottom: var(--space-5);
    }

    .content-head .content-title { margin-bottom: 0; }

    .form-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: var(--space-4);

      @include sm { grid-template-columns: 1fr 1fr; }
      &__full { @include sm { grid-column: 1 / -1; } }
    }

    .addr-form {
      padding: var(--space-4);
      border-radius: var(--radius-lg);
      background: var(--color-bg);
      margin-bottom: var(--space-5);
    }

    .addr-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: var(--space-4);
      @include md { grid-template-columns: 1fr 1fr; }
    }

    .addr-card {
      padding: var(--space-4);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-lg);
      font-size: var(--text-xs);
      color: var(--color-text-secondary);

      &__top {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: var(--space-2);
        strong { font-size: var(--text-sm); color: var(--color-text); }
      }

      p { margin-top: 3px; }
      &__actions { display: flex; gap: var(--space-2); margin-top: var(--space-3); }
    }

    .default-pill {
      padding: 2px 8px;
      border-radius: var(--radius-full);
      background: var(--color-primary-50);
      color: var(--color-primary-900);
      font-weight: 600;
    }

    .orders-list {
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
    }

    .order-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-3);
      padding: var(--space-4);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-lg);
      font-size: var(--text-sm);

      &__meta { font-size: var(--text-xs); color: var(--color-text-muted); margin-top: 2px; }
    }

    .status-badge {
      padding: 3px 10px;
      border-radius: var(--radius-full);
      font-size: var(--text-xs);
      font-weight: 700;
      text-transform: capitalize;
      background: var(--color-surface-subtle);
      color: var(--color-text-secondary);

      &--delivered { background: var(--color-success-50); color: var(--color-success-700); }
      &--shipped { background: var(--color-info-50); color: var(--color-info-600); }
      &--processing { background: var(--color-warning-50); color: var(--color-warning-700); }
      &--cancelled { background: var(--color-danger-50); color: var(--color-danger-700); }
    }
  `,
})
export class ProfilePageComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  protected readonly authStore = inject(AuthStore);
  protected readonly profileStore = inject(ProfileStore);
  protected readonly ordersStore = inject(OrdersStore);
  protected readonly wishlistStore = inject(WishlistStore);

  protected readonly activeTab = signal<ProfileTab>('info');
  protected readonly addingAddress = signal(false);

  protected readonly profileForm = this.fb.nonNullable.group({
    firstName: ['', [Validators.required]],
    lastName: ['', [Validators.required]],
    phone: [''],
  });

  protected readonly addressForm = this.fb.nonNullable.group({
    label: ['Home', [Validators.required]],
    fullName: ['', [Validators.required]],
    phone: ['', [Validators.required]],
    street: ['', [Validators.required]],
    city: ['', [Validators.required]],
    state: ['', [Validators.required]],
    postalCode: ['', [Validators.required]],
    country: ['United States', [Validators.required]],
  });

  protected readonly UserIcon = UserIcon;
  protected readonly MapPin = MapPin;
  protected readonly Package = Package;
  protected readonly Heart = Heart;
  protected readonly LogOut = LogOut;
  protected readonly Plus = Plus;
  protected readonly Trash2 = Trash2;

  ngOnInit(): void {
    const user = this.authStore.user();
    if (user) {
      this.profileForm.patchValue({
        firstName: user.firstName,
        lastName: user.lastName,
        phone: user.phone ?? '',
      });
      this.addressForm.patchValue({
        fullName: `${user.firstName} ${user.lastName}`,
        phone: user.phone ?? '',
      });
    }
    void this.ordersStore.loadUserOrders();
  }

  protected saveProfile(): void {
    if (this.profileForm.invalid) return;
    this.profileStore.updatePersonalInfo(this.profileForm.getRawValue());
  }

  protected saveAddress(): void {
    if (this.addressForm.invalid) {
      this.addressForm.markAllAsTouched();
      return;
    }
    this.profileStore.addAddress({
      ...this.addressForm.getRawValue(),
      isDefault: false,
    });
    this.addingAddress.set(false);
    this.addressForm.reset({ label: 'Home', country: 'United States' });
  }

  protected signOut(): void {
    this.authStore.logout();
    void this.router.navigate(['/']);
  }
}
