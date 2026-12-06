import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { LucideAngularModule, Search, SlidersHorizontal, X } from 'lucide-angular';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { Product, ProductQueryParams, ProductSortOption } from '../../core/models';
import { SeoService } from '../../core/services/seo.service';
import { BreadcrumbsComponent } from '../../shared/components/breadcrumbs/breadcrumbs.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { ErrorStateComponent } from '../../shared/components/error-state/error-state.component';
import { PaginationComponent } from '../../shared/components/pagination/pagination.component';
import { ProductCardComponent } from '../../shared/components/product-card/product-card.component';
import { SkeletonLoaderComponent } from '../../shared/components/skeleton-loader/skeleton-loader.component';
import { ProductsStore } from '../../state/products.store';

@Component({
  selector: 'app-products-page',
  standalone: true,
  imports: [
    FormsModule,
    ReactiveFormsModule,
    LucideAngularModule,
    ProductCardComponent,
    PaginationComponent,
    SkeletonLoaderComponent,
    EmptyStateComponent,
    ErrorStateComponent,
    BreadcrumbsComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './products-page.component.html',
  styleUrl: './products-page.component.scss',
})
export class ProductsPageComponent implements OnInit {
  protected readonly productsStore = inject(ProductsStore);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly seo = inject(SeoService);

  protected readonly searchControl = new FormControl('', { nonNullable: true });
  protected readonly mobileFiltersOpen = signal(false);

  protected readonly filters = signal<ProductQueryParams>({
    sort: 'popularity',
    page: 1,
    pageSize: 9,
  });

  protected readonly hasActiveFilters = computed(() => {
    const f = this.filters();
    return Boolean(
      f.search || f.categoryId || f.brand || f.minPrice || f.maxPrice || f.minRating || f.tag,
    );
  });

  protected readonly ratingOptions = [4.5, 4, 3.5];

  protected readonly Search = Search;
  protected readonly SlidersHorizontal = SlidersHorizontal;
  protected readonly X = X;

  ngOnInit(): void {
    this.seo.update({
      title: 'Shop Catalog',
      description:
        'Browse all ShopSphere products with instant search, category, brand, price, and rating filters.',
    });

    this.searchControl.valueChanges
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe((search) => {
        if ((this.filters().search ?? '') !== search.trim()) {
          this.updateQuery({ search: search.trim() || undefined, page: 1 });
        }
      });

    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const search = params.get('search') ?? '';
      if (this.searchControl.value !== search) {
        this.searchControl.setValue(search, { emitEvent: false });
      }

      const next: ProductQueryParams = {
        search: search || undefined,
        categoryId: params.get('category') || undefined,
        brand: params.get('brand') || undefined,
        minPrice: params.get('minPrice') ? Number(params.get('minPrice')) : undefined,
        maxPrice: params.get('maxPrice') ? Number(params.get('maxPrice')) : undefined,
        minRating: params.get('minRating') ? Number(params.get('minRating')) : undefined,
        tag: (params.get('tag') as Product['tags'][number] | null) ?? undefined,
        sort: (params.get('sort') as ProductSortOption | null) ?? 'popularity',
        page: params.get('page') ? Number(params.get('page')) : 1,
        pageSize: 9,
      };

      this.filters.set(next);
      void this.productsStore.loadCatalog(next);
    });
  }

  protected updateQuery(partial: Partial<ProductQueryParams>): void {
    const merged: ProductQueryParams = { ...this.filters(), ...partial };
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        search: merged.search || null,
        category: merged.categoryId || null,
        brand: merged.brand || null,
        minPrice: merged.minPrice ?? null,
        maxPrice: merged.maxPrice ?? null,
        minRating: merged.minRating ?? null,
        tag: merged.tag || null,
        sort: merged.sort && merged.sort !== 'popularity' ? merged.sort : null,
        page: merged.page && merged.page > 1 ? merged.page : null,
      },
      queryParamsHandling: 'merge',
    });
  }

  protected onCategoryChange(categoryId: string): void {
    this.updateQuery({ categoryId: categoryId || undefined, page: 1 });
  }

  protected onBrandChange(brand: string): void {
    this.updateQuery({ brand: brand || undefined, page: 1 });
  }

  protected onPriceChange(field: 'minPrice' | 'maxPrice', event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    const parsed = value.trim() === '' ? undefined : Math.max(0, Number(value));
    this.updateQuery({ [field]: Number.isNaN(parsed) ? undefined : parsed, page: 1 });
  }

  protected onRatingChange(rating: number | undefined): void {
    const current = this.filters().minRating;
    this.updateQuery({ minRating: current === rating ? undefined : rating, page: 1 });
  }

  protected onSortChange(sort: string): void {
    this.updateQuery({ sort: sort as ProductSortOption, page: 1 });
  }

  protected onPageChange(page: number): void {
    this.updateQuery({ page });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  protected clearFilters(): void {
    this.searchControl.setValue('', { emitEvent: false });
    void this.router.navigate([], { relativeTo: this.route, queryParams: {} });
  }

  protected reload(): void {
    void this.productsStore.loadCatalog(this.filters());
  }
}
