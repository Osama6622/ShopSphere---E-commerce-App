import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  LucideAngularModule,
  ArrowRight,
  Truck,
  ShieldCheck,
  RotateCcw,
  Sparkles,
  Mail,
  CheckCircle2,
} from 'lucide-angular';
import { NotificationService } from '../../core/services/notification.service';
import { SeoService } from '../../core/services/seo.service';
import { ErrorStateComponent } from '../../shared/components/error-state/error-state.component';
import { ProductCardComponent } from '../../shared/components/product-card/product-card.component';
import { SkeletonLoaderComponent } from '../../shared/components/skeleton-loader/skeleton-loader.component';
import { ImageFallbackDirective } from '../../shared/directives/image-fallback.directive';
import { ProductsStore } from '../../state/products.store';

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [
    RouterLink,
    ReactiveFormsModule,
    LucideAngularModule,
    ProductCardComponent,
    SkeletonLoaderComponent,
    ErrorStateComponent,
    ImageFallbackDirective,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './home-page.component.html',
  styleUrl: './home-page.component.scss',
})
export class HomePageComponent implements OnInit {
  protected readonly productsStore = inject(ProductsStore);
  private readonly notifications = inject(NotificationService);
  private readonly seo = inject(SeoService);

  protected readonly newsletterEmail = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.email],
  });
  protected readonly subscribed = signal(false);

  protected readonly ArrowRight = ArrowRight;
  protected readonly Truck = Truck;
  protected readonly ShieldCheck = ShieldCheck;
  protected readonly RotateCcw = RotateCcw;
  protected readonly Sparkles = Sparkles;
  protected readonly Mail = Mail;
  protected readonly CheckCircle2 = CheckCircle2;

  ngOnInit(): void {
    this.seo.update({
      title: 'ShopSphere — Curated Premium E-Commerce',
      description:
        'Shop modern electronics, minimalist apparel, architectural home essentials, and fitness gear with free shipping over $120.',
    });
    if (this.productsStore.allProducts().length === 0) {
      void this.productsStore.loadOverview();
    }
  }

  protected reload(): void {
    void this.productsStore.loadOverview();
  }

  protected subscribeNewsletter(): void {
    if (this.newsletterEmail.invalid) {
      this.newsletterEmail.markAsTouched();
      return;
    }
    this.subscribed.set(true);
    this.notifications.success(
      'Welcome to ShopSphere',
      'You are subscribed! Use code WELCOME10 for 10% off your first order.',
    );
    this.newsletterEmail.reset();
  }
}
