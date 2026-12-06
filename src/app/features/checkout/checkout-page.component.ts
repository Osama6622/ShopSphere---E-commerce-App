import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  LucideAngularModule,
  CheckCircle2,
  Truck,
  CreditCard,
  ShieldCheck,
  ArrowLeft,
  ArrowRight,
  MapPin,
} from 'lucide-angular';
import { DELIVERY_METHODS } from '../../core/mock-data/coupons.seed';
import { Address, DeliveryMethodId, Order, PaymentMethodType } from '../../core/models';
import { BreadcrumbsComponent } from '../../shared/components/breadcrumbs/breadcrumbs.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { ImageFallbackDirective } from '../../shared/directives/image-fallback.directive';
import { CurrencyFormatPipe } from '../../shared/pipes/currency-format.pipe';
import { getEffectiveUnitPrice } from '../../shared/utils/cart-calculations.util';
import { AuthStore } from '../../state/auth.store';
import { CartStore } from '../../state/cart.store';
import { OrdersStore } from '../../state/orders.store';

@Component({
  selector: 'app-checkout-page',
  standalone: true,
  imports: [
    RouterLink,
    FormsModule,
    ReactiveFormsModule,
    LucideAngularModule,
    CurrencyFormatPipe,
    ImageFallbackDirective,
    BreadcrumbsComponent,
    EmptyStateComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './checkout-page.component.html',
  styleUrl: './checkout-page.component.scss',
})
export class CheckoutPageComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  protected readonly authStore = inject(AuthStore);
  protected readonly cartStore = inject(CartStore);
  protected readonly ordersStore = inject(OrdersStore);

  protected readonly deliveryMethods = DELIVERY_METHODS;
  protected readonly steps = ['Shipping', 'Delivery', 'Payment', 'Review', 'Confirmation'];
  protected readonly currentStep = signal(1);
  protected readonly paymentMethod = signal<PaymentMethodType>('card');
  protected readonly demoCardHolder = signal('');
  protected readonly couponInput = signal('');
  protected readonly confirmedOrder = signal<Order | null>(null);

  protected readonly shippingForm = this.fb.nonNullable.group({
    label: ['Home'],
    fullName: ['', [Validators.required, Validators.minLength(2)]],
    phone: ['', [Validators.required, Validators.minLength(7)]],
    street: ['', [Validators.required, Validators.minLength(4)]],
    apartment: [''],
    city: ['', [Validators.required]],
    state: ['', [Validators.required]],
    postalCode: ['', [Validators.required, Validators.minLength(4)]],
    country: ['United States', [Validators.required]],
  });

  protected readonly getEffectiveUnitPrice = getEffectiveUnitPrice;
  protected readonly CheckCircle2 = CheckCircle2;
  protected readonly Truck = Truck;
  protected readonly CreditCard = CreditCard;
  protected readonly ShieldCheck = ShieldCheck;
  protected readonly ArrowLeft = ArrowLeft;
  protected readonly ArrowRight = ArrowRight;
  protected readonly MapPin = MapPin;

  ngOnInit(): void {
    const user = this.authStore.user();
    if (user) {
      this.demoCardHolder.set(`${user.firstName} ${user.lastName}`);
      const def = user.addresses.find((a) => a.isDefault) ?? user.addresses[0];
      if (def) {
        this.applySavedAddress(def);
      } else {
        this.shippingForm.patchValue({
          fullName: `${user.firstName} ${user.lastName}`,
          phone: user.phone ?? '',
        });
      }
    }
  }

  protected applySavedAddress(address: Address): void {
    this.shippingForm.patchValue({
      label: address.label,
      fullName: address.fullName,
      phone: address.phone,
      street: address.street,
      apartment: address.apartment ?? '',
      city: address.city,
      state: address.state,
      postalCode: address.postalCode,
      country: address.country,
    });
  }

  protected isInvalid(field: keyof typeof this.shippingForm.controls): boolean {
    const ctrl = this.shippingForm.controls[field];
    return ctrl.invalid && ctrl.touched;
  }

  protected selectDelivery(id: DeliveryMethodId): void {
    this.cartStore.setDeliveryMethod(id);
  }

  protected nextStep(): void {
    if (this.currentStep() === 1) {
      if (this.shippingForm.invalid) {
        this.shippingForm.markAllAsTouched();
        return;
      }
    }
    this.currentStep.update((s) => Math.min(4, s + 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  protected prevStep(): void {
    this.currentStep.update((s) => Math.max(1, s - 1));
  }

  protected async applyCoupon(): Promise<void> {
    const res = await this.cartStore.applyCouponCode(this.couponInput());
    if (res.success) {
      this.couponInput.set('');
    }
  }

  protected async placeOrder(): Promise<void> {
    const raw = this.shippingForm.getRawValue();
    const order = await this.ordersStore.placeOrder({
      shippingAddress: raw,
      deliveryMethod: this.cartStore.deliveryMethod(),
      paymentMethod: this.paymentMethod(),
      paymentLast4: this.paymentMethod() === 'card' ? '4242' : undefined,
      couponCode: this.cartStore.coupon()?.code,
    });

    if (order) {
      this.confirmedOrder.set(order);
      this.currentStep.set(5);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }
}
