import { A11yModule } from '@angular/cdk/a11y';
import { ChangeDetectionStrategy, Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { LucideAngularModule, Plus, Pencil, Trash2, Search, X } from 'lucide-angular';
import { Product } from '../../core/models';
import { ImageFallbackDirective } from '../../shared/directives/image-fallback.directive';
import { CurrencyFormatPipe } from '../../shared/pipes/currency-format.pipe';
import { AdminStore } from '../../state/admin.store';

@Component({
  selector: 'app-admin-products',
  standalone: true,
  imports: [
    FormsModule,
    ReactiveFormsModule,
    A11yModule,
    LucideAngularModule,
    CurrencyFormatPipe,
    ImageFallbackDirective,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="admin-page">
      <div class="admin-page__head">
        <div>
          <h1>Products Management</h1>
          <p>{{ filteredProducts().length }} product(s) in catalog</p>
        </div>
        <button type="button" class="btn btn--accent" (click)="openCreateModal()">
          <lucide-icon [img]="Plus" [size]="16" aria-hidden="true" />
          Add Product
        </button>
      </div>

      <div class="card toolbar">
        <div class="search-box">
          <lucide-icon [img]="Search" [size]="16" class="search-box__icon" aria-hidden="true" />
          <label for="admin-prod-search" class="sr-only">Search products</label>
          <input
            id="admin-prod-search"
            type="search"
            class="form-field__input search-box__input"
            placeholder="Search by name, SKU, or brand..."
            [ngModel]="searchTerm()"
            (ngModelChange)="searchTerm.set($event)"
          />
        </div>
        <label for="admin-cat-filter" class="sr-only">Filter by category</label>
        <select
          id="admin-cat-filter"
          class="form-field__select toolbar__select"
          [ngModel]="categoryFilter()"
          (ngModelChange)="categoryFilter.set($event)"
        >
          <option value="">All Categories</option>
          @for (cat of adminStore.categories(); track cat.id) {
            <option [value]="cat.id">{{ cat.name }}</option>
          }
        </select>
      </div>

      <div class="card table-card">
        <div class="table-scroll">
          <table class="data-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Rating</th>
                <th class="col-actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (prod of filteredProducts(); track prod.id) {
                <tr>
                  <td>
                    <div class="prod-cell">
                      <img [src]="prod.images[0]" [alt]="prod.name" appImageFallback />
                      <div>
                        <strong>{{ prod.name }}</strong>
                        <span>{{ prod.sku }} · {{ prod.brand }}</span>
                      </div>
                    </div>
                  </td>
                  <td>{{ prod.categoryName }}</td>
                  <td>
                    <strong>{{ (prod.discountPrice ?? prod.price) | currencyFormat }}</strong>
                    @if (prod.discountPrice) {
                      <span class="strike">{{ prod.price | currencyFormat }}</span>
                    }
                  </td>
                  <td>
                    <span class="stock-badge" [class.low]="prod.stock <= 10" [class.zero]="prod.stock === 0">
                      {{ prod.stock === 0 ? 'Out of Stock' : prod.stock + ' units' }}
                    </span>
                  </td>
                  <td>★ {{ prod.rating.toFixed(1) }}</td>
                  <td class="col-actions">
                    <button
                      type="button"
                      class="btn btn--ghost btn--sm"
                      [attr.aria-label]="'Edit ' + prod.name"
                      (click)="openEditModal(prod)"
                    >
                      <lucide-icon [img]="Pencil" [size]="15" />
                    </button>
                    <button
                      type="button"
                      class="btn btn--ghost btn--sm danger-btn"
                      [attr.aria-label]="'Delete ' + prod.name"
                      (click)="deletingProduct.set(prod)"
                    >
                      <lucide-icon [img]="Trash2" [size]="15" />
                    </button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>

      <!-- Add / Edit Product Modal -->
      @if (modalOpen()) {
        <div class="modal-backdrop" role="presentation" (click)="closeModal()">
          <div
            class="card modal"
            role="dialog"
            aria-modal="true"
            [attr.aria-label]="editingId() ? 'Edit Product' : 'Add Product'"
            cdkTrapFocus
            cdkTrapFocusAutoCapture
            (click)="$event.stopPropagation()"
            (keydown.escape)="closeModal()"
          >
            <div class="modal__head">
              <h2>{{ editingId() ? 'Edit Product' : 'Add New Product' }}</h2>
              <button type="button" class="btn btn--ghost btn--icon" aria-label="Close modal" (click)="closeModal()">
                <lucide-icon [img]="X" [size]="18" />
              </button>
            </div>

            <form [formGroup]="form" (ngSubmit)="saveProduct()" class="modal-form" novalidate>
              <div class="form-grid">
                <div class="form-field form-grid__full">
                  <label for="p-name" class="form-field__label">Product Name <span class="required">*</span></label>
                  <input id="p-name" type="text" formControlName="name" class="form-field__input" />
                </div>

                <div class="form-field">
                  <label for="p-sku" class="form-field__label">SKU <span class="required">*</span></label>
                  <input id="p-sku" type="text" formControlName="sku" class="form-field__input" />
                </div>

                <div class="form-field">
                  <label for="p-brand" class="form-field__label">Brand <span class="required">*</span></label>
                  <input id="p-brand" type="text" formControlName="brand" class="form-field__input" />
                </div>

                <div class="form-field">
                  <label for="p-cat" class="form-field__label">Category <span class="required">*</span></label>
                  <select id="p-cat" formControlName="categoryId" class="form-field__select">
                    @for (cat of adminStore.categories(); track cat.id) {
                      <option [value]="cat.id">{{ cat.name }}</option>
                    }
                  </select>
                </div>

                <div class="form-field">
                  <label for="p-stock" class="form-field__label">Stock <span class="required">*</span></label>
                  <input id="p-stock" type="number" min="0" formControlName="stock" class="form-field__input" />
                </div>

                <div class="form-field">
                  <label for="p-price" class="form-field__label">Price ($) <span class="required">*</span></label>
                  <input id="p-price" type="number" min="1" step="0.01" formControlName="price" class="form-field__input" />
                </div>

                <div class="form-field">
                  <label for="p-disc" class="form-field__label">Discount Price (Optional)</label>
                  <input id="p-disc" type="number" min="0" step="0.01" formControlName="discountPrice" class="form-field__input" />
                </div>

                <div class="form-field form-grid__full">
                  <label for="p-img" class="form-field__label">Image URL <span class="required">*</span></label>
                  <input id="p-img" type="url" formControlName="imageUrl" class="form-field__input" />
                </div>

                <div class="form-field form-grid__full">
                  <label for="p-short" class="form-field__label">Short Description <span class="required">*</span></label>
                  <input id="p-short" type="text" formControlName="shortDescription" class="form-field__input" />
                </div>

                <div class="form-field form-grid__full">
                  <label for="p-desc" class="form-field__label">Full Description <span class="required">*</span></label>
                  <textarea id="p-desc" rows="3" formControlName="description" class="form-field__textarea"></textarea>
                </div>
              </div>

              <div class="modal__actions">
                <button type="button" class="btn btn--outline" (click)="closeModal()">Cancel</button>
                <button type="submit" class="btn btn--primary" [disabled]="form.invalid">
                  {{ editingId() ? 'Save Changes' : 'Create Product' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      }

      <!-- Delete Confirmation Modal -->
      @if (deletingProduct(); as prod) {
        <div class="modal-backdrop" role="presentation" (click)="deletingProduct.set(null)">
          <div class="card modal modal--sm" role="alertdialog" aria-modal="true" aria-label="Confirm delete product" cdkTrapFocus cdkTrapFocusAutoCapture (click)="$event.stopPropagation()" (keydown.escape)="deletingProduct.set(null)">
            <h2>Delete Product?</h2>
            <p class="confirm-text">
              Are you sure you want to permanently remove <strong>{{ prod.name }}</strong> from the catalog?
            </p>
            <div class="modal__actions">
              <button type="button" class="btn btn--outline" (click)="deletingProduct.set(null)">Cancel</button>
              <button type="button" class="btn btn--danger" (click)="confirmDelete(prod.id)">Delete</button>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: `
    @use 'mixins' as *;

    .admin-page { display: flex; flex-direction: column; gap: var(--space-5); }
    .admin-page__head {
      display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: var(--space-4);
      h1 { font-size: var(--text-2xl); color: var(--color-primary-900); }
      p { font-size: var(--text-sm); color: var(--color-text-secondary); margin-top: 2px; }
    }

    .toolbar {
      padding: var(--space-4);
      display: flex; flex-wrap: wrap; gap: var(--space-3); align-items: center;

      &__select { max-width: 220px; }
    }

    .search-box {
      position: relative; flex: 1; min-width: 220px;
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

    .prod-cell {
      display: flex; align-items: center; gap: var(--space-3);
      img { width: 44px; height: 44px; border-radius: var(--radius-md); object-fit: cover; flex-shrink: 0; }
      strong { display: block; }
      span { font-size: var(--text-xs); color: var(--color-text-muted); }
    }

    .strike { margin-left: 6px; font-size: var(--text-xs); color: var(--color-text-muted); text-decoration: line-through; }

    .stock-badge {
      padding: 3px 10px; border-radius: var(--radius-full); font-size: 11px; font-weight: 700;
      background: var(--color-success-50); color: var(--color-success-700);
      &.low { background: var(--color-warning-50); color: var(--color-warning-700); }
      &.zero { background: var(--color-danger-50); color: var(--color-danger-700); }
    }

    .col-actions { text-align: right; white-space: nowrap; }
    .danger-btn:hover { color: var(--color-danger-600); background: var(--color-danger-50); }

    .modal-backdrop {
      position: fixed; inset: 0; z-index: var(--z-modal);
      background: rgba(15, 23, 42, 0.55); backdrop-filter: blur(2px);
      display: grid; place-items: center; padding: var(--space-4);
    }

    .modal {
      width: 100%; max-width: 640px; max-height: 90dvh; overflow-y: auto; padding: var(--space-6);
      &--sm { max-width: 420px; }
      &__head { display: flex; justify-content: space-between; align-items: center; margin-bottom: var(--space-5); }
      &__actions { display: flex; justify-content: flex-end; gap: var(--space-3); margin-top: var(--space-6); }
    }

    .confirm-text { font-size: var(--text-sm); color: var(--color-text-secondary); margin-top: var(--space-3); }

    .form-grid {
      display: grid; grid-template-columns: 1fr; gap: var(--space-4);
      @include sm { grid-template-columns: 1fr 1fr; }
      &__full { @include sm { grid-column: 1 / -1; } }
    }
  `,
})
export class AdminProductsComponent implements OnInit {
  protected readonly adminStore = inject(AdminStore);
  private readonly fb = inject(FormBuilder);

  protected readonly searchTerm = signal('');
  protected readonly categoryFilter = signal('');
  protected readonly modalOpen = signal(false);
  protected readonly editingId = signal<string | null>(null);
  protected readonly deletingProduct = signal<Product | null>(null);

  protected readonly filteredProducts = computed(() => {
    const q = this.searchTerm().trim().toLowerCase();
    const cat = this.categoryFilter();
    return this.adminStore.products().filter((p) => {
      const matchesCat = !cat || p.categoryId === cat;
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  });

  protected readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required]],
    sku: ['', [Validators.required]],
    brand: ['', [Validators.required]],
    categoryId: ['cat-electronics', [Validators.required]],
    price: [99, [Validators.required, Validators.min(1)]],
    discountPrice: [null as number | null],
    stock: [20, [Validators.required, Validators.min(0)]],
    imageUrl: [
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
      [Validators.required],
    ],
    shortDescription: ['', [Validators.required]],
    description: ['', [Validators.required]],
  });

  protected readonly Plus = Plus;
  protected readonly Pencil = Pencil;
  protected readonly Trash2 = Trash2;
  protected readonly Search = Search;
  protected readonly X = X;

  ngOnInit(): void {
    if (this.adminStore.products().length === 0) {
      void this.adminStore.loadDashboardData();
    }
  }

  protected openCreateModal(): void {
    this.editingId.set(null);
    this.form.reset({
      name: '',
      sku: `SKU-${Math.floor(1000 + Math.random() * 9000)}`,
      brand: '',
      categoryId: this.adminStore.categories()[0]?.id ?? 'cat-electronics',
      price: 99,
      discountPrice: null,
      stock: 20,
      imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
      shortDescription: '',
      description: '',
    });
    this.modalOpen.set(true);
  }

  protected openEditModal(product: Product): void {
    this.editingId.set(product.id);
    this.form.patchValue({
      name: product.name,
      sku: product.sku,
      brand: product.brand,
      categoryId: product.categoryId,
      price: product.price,
      discountPrice: product.discountPrice ?? null,
      stock: product.stock,
      imageUrl: product.images[0] ?? '',
      shortDescription: product.shortDescription,
      description: product.description,
    });
    this.modalOpen.set(true);
  }

  protected closeModal(): void {
    this.modalOpen.set(false);
  }

  protected async saveProduct(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    const category = this.adminStore.categories().find((c) => c.id === raw.categoryId);
    const slug = raw.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    const payload = {
      name: raw.name.trim(),
      sku: raw.sku.trim(),
      slug,
      brand: raw.brand.trim(),
      categoryId: raw.categoryId,
      categoryName: category?.name ?? 'General',
      price: Number(raw.price),
      discountPrice: raw.discountPrice ? Number(raw.discountPrice) : undefined,
      stock: Number(raw.stock),
      images: [raw.imageUrl.trim()],
      shortDescription: raw.shortDescription.trim(),
      description: raw.description.trim(),
      rating: 4.8,
      tags: ['new-arrival'] as Product['tags'],
      featured: true,
    };

    const id = this.editingId();
    if (id) {
      await this.adminStore.updateProduct(id, payload);
    } else {
      await this.adminStore.createProduct(payload);
    }
    this.closeModal();
  }

  protected async confirmDelete(id: string): Promise<void> {
    await this.adminStore.deleteProduct(id);
    this.deletingProduct.set(null);
  }
}
