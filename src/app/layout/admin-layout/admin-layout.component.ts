import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import {
  LucideAngularModule,
  LayoutDashboard,
  Package,
  FolderTree,
  ShoppingCart,
  Users,
  Store,
  LogOut,
  Menu,
  X,
} from 'lucide-angular';
import { AuthStore } from '../../state/auth.store';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="admin-shell">
      <aside class="sidebar" [class.sidebar--open]="sidebarOpen()" aria-label="Admin navigation">
        <div class="sidebar__head">
          <a routerLink="/admin" class="admin-brand" (click)="sidebarOpen.set(false)">
            <span class="admin-brand__mark">S</span>
            <div>
              <strong>ShopSphere</strong>
              <span>Admin Console</span>
            </div>
          </a>
          <button
            type="button"
            class="close-btn"
            aria-label="Close sidebar"
            (click)="sidebarOpen.set(false)"
          >
            <lucide-icon [img]="X" [size]="20" />
          </button>
        </div>

        <nav class="sidebar__nav">
          <a
            routerLink="/admin"
            routerLinkActive="active"
            [routerLinkActiveOptions]="{ exact: true }"
            class="side-link"
            (click)="sidebarOpen.set(false)"
          >
            <lucide-icon [img]="LayoutDashboard" [size]="18" aria-hidden="true" />
            Dashboard
          </a>
          <a
            routerLink="/admin/products"
            routerLinkActive="active"
            class="side-link"
            (click)="sidebarOpen.set(false)"
          >
            <lucide-icon [img]="Package" [size]="18" aria-hidden="true" />
            Products
          </a>
          <a
            routerLink="/admin/categories"
            routerLinkActive="active"
            class="side-link"
            (click)="sidebarOpen.set(false)"
          >
            <lucide-icon [img]="FolderTree" [size]="18" aria-hidden="true" />
            Categories
          </a>
          <a
            routerLink="/admin/orders"
            routerLinkActive="active"
            class="side-link"
            (click)="sidebarOpen.set(false)"
          >
            <lucide-icon [img]="ShoppingCart" [size]="18" aria-hidden="true" />
            Orders
          </a>
          <a
            routerLink="/admin/customers"
            routerLinkActive="active"
            class="side-link"
            (click)="sidebarOpen.set(false)"
          >
            <lucide-icon [img]="Users" [size]="18" aria-hidden="true" />
            Customers
          </a>
        </nav>

        <div class="sidebar__footer">
          <a routerLink="/" class="side-link">
            <lucide-icon [img]="Store" [size]="18" aria-hidden="true" />
            View Storefront
          </a>
          <button type="button" class="side-link side-link--danger" (click)="signOut()">
            <lucide-icon [img]="LogOut" [size]="18" aria-hidden="true" />
            Sign Out
          </button>
        </div>
      </aside>

      <div class="admin-main">
        <header class="admin-topbar">
          <button
            type="button"
            class="menu-btn"
            aria-label="Open admin menu"
            (click)="sidebarOpen.set(true)"
          >
            <lucide-icon [img]="Menu" [size]="20" />
          </button>

          <div class="admin-topbar__right">
            <a routerLink="/" class="btn btn--outline btn--sm">Storefront</a>
            <div class="admin-user">
              <span class="admin-user__dot">{{ authStore.user()?.firstName?.[0] ?? 'A' }}</span>
              <span class="admin-user__name">{{ authStore.fullName() }}</span>
            </div>
          </div>
        </header>

        <main class="admin-content">
          <router-outlet />
        </main>
      </div>
    </div>
  `,
  styles: `
    @use 'mixins' as *;

    .admin-shell {
      min-height: 100dvh;
      display: grid;
      grid-template-columns: 1fr;
      background: var(--color-bg);

      @include lg {
        grid-template-columns: 260px 1fr;
      }
    }

    .sidebar {
      position: fixed;
      inset: 0 auto 0 0;
      width: 260px;
      z-index: var(--z-drawer);
      background: var(--color-primary-950);
      color: var(--color-primary-100);
      display: flex;
      flex-direction: column;
      padding: var(--space-5);
      transform: translateX(-100%);
      transition: transform var(--transition-base);

      &--open {
        transform: translateX(0);
      }

      @include lg {
        position: sticky;
        top: 0;
        height: 100dvh;
        transform: none;
      }

      &__head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding-bottom: var(--space-5);
        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
      }

      &__nav {
        display: flex;
        flex-direction: column;
        gap: 6px;
        margin-top: var(--space-5);
        flex: 1;
      }

      &__footer {
        display: flex;
        flex-direction: column;
        gap: 6px;
        padding-top: var(--space-4);
        border-top: 1px solid rgba(255, 255, 255, 0.1);
      }
    }

    .admin-brand {
      display: flex;
      align-items: center;
      gap: var(--space-3);

      &__mark {
        display: grid;
        place-items: center;
        width: 36px;
        height: 36px;
        border-radius: var(--radius-md);
        background: var(--color-accent-500);
        color: var(--color-text-inverse);
        font-family: var(--font-display);
        font-weight: 800;
      }

      strong { display: block; color: var(--color-text-inverse); font-size: var(--text-base); }
      span { font-size: 11px; color: #94a3b8; }
    }

    .side-link {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      width: 100%;
      padding: 0.65rem 0.85rem;
      border: 0;
      border-radius: var(--radius-md);
      background: transparent;
      color: #cbd5e1;
      font-size: var(--text-sm);
      font-weight: 500;
      text-align: left;
      transition: all var(--transition-fast);

      &:hover {
        background: rgba(255, 255, 255, 0.08);
        color: var(--color-text-inverse);
      }

      &.active {
        background: var(--color-accent-500);
        color: var(--color-text-inverse);
        font-weight: 600;
      }

      &--danger:hover {
        background: rgba(220, 38, 38, 0.2);
        color: #fca5a5;
      }
    }

    .close-btn,
    .menu-btn {
      display: inline-grid;
      place-items: center;
      width: 36px;
      height: 36px;
      border: 1px solid var(--color-border);
      border-radius: var(--radius-md);
      background: var(--color-surface);
      color: var(--color-primary-900);

      @include lg {
        display: none;
      }
    }

    .close-btn {
      background: transparent;
      border-color: rgba(255, 255, 255, 0.2);
      color: var(--color-text-inverse);
    }

    .admin-main {
      display: flex;
      flex-direction: column;
      min-width: 0;
    }

    .admin-topbar {
      position: sticky;
      top: 0;
      z-index: var(--z-sticky);
      height: 64px;
      padding-inline: var(--space-5);
      background: var(--color-surface);
      border-bottom: 1px solid var(--color-border);
      display: flex;
      align-items: center;
      justify-content: space-between;

      &__right {
        display: flex;
        align-items: center;
        gap: var(--space-3);
        margin-left: auto;
      }
    }

    .admin-user {
      display: inline-flex;
      align-items: center;
      gap: var(--space-2);
      font-size: var(--text-sm);
      font-weight: 600;

      &__dot {
        display: grid;
        place-items: center;
        width: 32px;
        height: 32px;
        border-radius: var(--radius-full);
        background: var(--color-primary-900);
        color: var(--color-text-inverse);
        font-size: var(--text-xs);
      }
    }

    .admin-content {
      padding: var(--space-6);
      max-width: 1360px;
      width: 100%;
      margin-inline: auto;
    }
  `,
})
export class AdminLayoutComponent {
  protected readonly authStore = inject(AuthStore);
  private readonly router = inject(Router);

  protected readonly sidebarOpen = signal(false);

  protected readonly LayoutDashboard = LayoutDashboard;
  protected readonly Package = Package;
  protected readonly FolderTree = FolderTree;
  protected readonly ShoppingCart = ShoppingCart;
  protected readonly Users = Users;
  protected readonly Store = Store;
  protected readonly LogOut = LogOut;
  protected readonly Menu = Menu;
  protected readonly X = X;

  protected signOut(): void {
    this.authStore.logout();
    void this.router.navigate(['/']);
  }
}
