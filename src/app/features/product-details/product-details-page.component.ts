import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { DatePipe } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import {
  LucideAngularModule,
  Heart,
  ShoppingBag,
  CheckCircle2,
  AlertCircle,
  Truck,
  ShieldCheck,
  RotateCcw,
} from 'lucide-angular';
import { Product } from '../../core/models';
import { SeoService } from '../../core/services/seo.service';
import {
  BreadcrumbItem,
  BreadcrumbsComponent,
} from '../../shared/components/breadcrumbs/breadcrumbs.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { ProductCardComponent } from '../../shared/components/product-card/product-card.component';
import { QuantitySelectorComponent } from '../../shared/components/quantity-selector/quantity-selector.component';
import { RatingStarsComponent } from '../../shared/components/rating-stars/rating-stars.component';
import { SkeletonLoaderComponent } from '../../shared/components/skeleton-loader/skeleton-loader.component';
import { ImageFallbackDirective } from '../../shared/directives/image-fallback.directive';
import { CurrencyFormatPipe } from '../../shared/pipes/currency-format.pipe';
import {
  getDiscountPercentage,
  getEffectiveUnitPrice,
} from '../../shared/utils/cart-calculations.util';
import { CartStore } from '../../state/cart.store';
import { ProductsStore } from '../../state/products.store';
import { WishlistStore } from '../../state/wishlist.store';

@Component({
  selector: 'app-product-details-page',
  standalone: true,
  imports: [
    DatePipe,
    LucideAngularModule,
    CurrencyFormatPipe,
    ImageFallbackDirective,
    BreadcrumbsComponent,
    RatingStarsComponent,
    QuantitySelectorComponent,
    ProductCardComponent,
    EmptyStateComponent,
    SkeletonLoaderComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './product-details-page.component.html',
  styleUrl: './product-details-page.component.scss',
})
export class ProductDetailsPageComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private readonly productsStore = inject(ProductsStore);
  private readonly cartStore = inject(CartStore);
  private readonly wishlistStore = inject(WishlistStore);
  private readonly seo = inject(SeoService);

  protected readonly loading = signal(true);
  protected readonly product = signal<Product | null>(null);
  protected readonly activeImageIndex = signal(0);
  protected readonly selectedSize = signal<string | undefined>(undefined);
  protected readonly selectedColor = signal<string | undefined>(undefined);
  protected readonly quantity = signal(1);

  protected readonly activeImage = computed(() => {
    const p = this.product();
    if (!p || p.images.length === 0) return '';
    return p.images[this.activeImageIndex()] ?? p.images[0];
  });

  protected readonly effectivePrice = computed(() => {
    const p = this.product();
    return p ? getEffectiveUnitPrice(p) : 0;
  });

  protected readonly discountPct = computed(() => {
    const p = this.product();
    return p ? getDiscountPercentage(p) : 0;
  });

  protected readonly isWishlisted = computed(() => {
    const p = this.product();
    return p ? this.wishlistStore.isInWishlist(p.id) : false;
  });

  protected readonly relatedProducts = computed(() => {
    const p = this.product();
    return p ? this.productsStore.getRelatedProducts(p, 4) : [];
  });

  protected readonly breadcrumbs = computed<BreadcrumbItem[]>(() => {
    const p = this.product();
    if (!p) {
      return [{ label: 'Home', link: '/' }, { label: 'Products', link: '/products' }];
    }
    return [
      { label: 'Home', link: '/' },
      { label: 'Products', link: '/products' },
      { label: p.name },
    ];
  });

  protected readonly Heart = Heart;
  protected readonly ShoppingBag = ShoppingBag;
  protected readonly CheckCircle2 = CheckCircle2;
  protected readonly AlertCircle = AlertCircle;
  protected readonly Truck = Truck;
  protected readonly ShieldCheck = ShieldCheck;
  protected readonly RotateCcw = RotateCcw;

  ngOnInit(): void {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const slug = params.get('slug');
      if (slug) {
        void this.loadProduct(slug);
      }
    });
  }

  private async loadProduct(slug: string): Promise<void> {
    this.loading.set(true);
    const found = await this.productsStore.getProductDetail(slug);
    this.product.set(found);
    this.activeImageIndex.set(0);
    this.quantity.set(1);
    this.selectedSize.set(found?.variants?.sizes?.[0]);
    this.selectedColor.set(found?.variants?.colors?.[0]?.name);

    if (found) {
      this.seo.update({
        title: found.name,
        description: found.shortDescription,
        image: found.images[0],
      });
    } else {
      this.seo.update({ title: 'Product Unavailable' });
    }
    this.loading.set(false);
  }

  protected selectImage(index: number): void {
    this.activeImageIndex.set(index);
  }

  protected addToCart(): void {
    const p = this.product();
    if (!p || p.stock <= 0) return;
    this.cartStore.addItem(p, this.quantity(), {
      size: this.selectedSize(),
      color: this.selectedColor(),
    });
  }

  protected toggleWishlist(): void {
    const p = this.product();
    if (p) {
      this.wishlistStore.toggle(p);
    }
  }
}
