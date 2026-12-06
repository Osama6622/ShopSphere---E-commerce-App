import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  LucideAngularModule,
  Trash2,
  Tag,
  ArrowRight,
  Truck,
  X,
} from 'lucide-angular';
import { CartItem } from '../../core/models';
import { BreadcrumbsComponent } from '../../shared/components/breadcrumbs/breadcrumbs.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { QuantitySelectorComponent } from '../../shared/components/quantity-selector/quantity-selector.component';
import { ImageFallbackDirective } from '../../shared/directives/image-fallback.directive';
import { CurrencyFormatPipe } from '../../shared/pipes/currency-format.pipe';
import { getEffectiveUnitPrice } from '../../shared/utils/cart-calculations.util';
import { CartStore } from '../../state/cart.store';

@Component({
  selector: 'app-cart-page',
  standalone: true,
  imports: [
    RouterLink,
    FormsModule,
    LucideAngularModule,
    CurrencyFormatPipe,
    ImageFallbackDirective,
    BreadcrumbsComponent,
    EmptyStateComponent,
    QuantitySelectorComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './cart-page.component.html',
  styleUrl: './cart-page.component.scss',
})
export class CartPageComponent {
  protected readonly cartStore = inject(CartStore);

  protected readonly couponInput = signal('');
  protected readonly couponFeedback = signal<string | null>(null);

  protected readonly Trash2 = Trash2;
  protected readonly Tag = Tag;
  protected readonly ArrowRight = ArrowRight;
  protected readonly Truck = Truck;
  protected readonly X = X;

  protected unitPrice(item: CartItem): number {
    return getEffectiveUnitPrice(item.product);
  }

  protected lineTotal(item: CartItem): number {
    return this.unitPrice(item) * item.quantity;
  }

  protected async applyCoupon(): Promise<void> {
    this.couponFeedback.set(null);
    const res = await this.cartStore.applyCouponCode(this.couponInput());
    if (res.success) {
      this.couponInput.set('');
    } else {
      this.couponFeedback.set(res.message);
    }
  }
}
