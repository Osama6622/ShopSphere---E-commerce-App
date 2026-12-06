import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import {
  LucideAngularModule,
  Search,
  ShoppingBag,
  Heart,
  User,
  Menu,
  X,
  ShieldCheck,
  Sparkles,
  LogOut,
} from 'lucide-angular';
import { SEED_CATEGORIES } from '../../core/mock-data/categories.seed';
import { AuthStore } from '../../state/auth.store';
import { CartStore } from '../../state/cart.store';
import { WishlistStore } from '../../state/wishlist.store';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, FormsModule, LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
})
export class HeaderComponent {
  private readonly router = inject(Router);
  protected readonly authStore = inject(AuthStore);
  private readonly cartStore = inject(CartStore);
  private readonly wishlistStore = inject(WishlistStore);

  protected readonly categories = SEED_CATEGORIES;
  protected readonly mobileMenuOpen = signal(false);
  protected readonly searchQuery = signal('');

  protected readonly cartCount = computed(() => this.cartStore.totals().itemCount);
  protected readonly wishlistCount = this.wishlistStore.count;

  protected readonly Search = Search;
  protected readonly ShoppingBag = ShoppingBag;
  protected readonly Heart = Heart;
  protected readonly User = User;
  protected readonly Menu = Menu;
  protected readonly X = X;
  protected readonly ShieldCheck = ShieldCheck;
  protected readonly Sparkles = Sparkles;
  protected readonly LogOut = LogOut;

  protected signOut(): void {
    this.authStore.logout();
    this.closeMobileMenu();
    void this.router.navigate(['/']);
  }

  protected toggleMobileMenu(): void {
    this.mobileMenuOpen.update((open) => !open);
  }

  protected closeMobileMenu(): void {
    this.mobileMenuOpen.set(false);
  }

  protected onSearchSubmit(): void {
    const query = this.searchQuery().trim();
    this.closeMobileMenu();
    void this.router.navigate(['/products'], {
      queryParams: query ? { search: query } : {},
    });
  }
}
