import { A11yModule } from '@angular/cdk/a11y';
import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { LucideAngularModule, Plus, Pencil, Trash2, X } from 'lucide-angular';
import { Category } from '../../core/models';
import { AdminStore } from '../../state/admin.store';

@Component({
  selector: 'app-admin-categories',
  standalone: true,
  imports: [ReactiveFormsModule, A11yModule, LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="admin-page">
      <div class="admin-page__head">
        <div>
          <h1>Categories Management</h1>
          <p>{{ adminStore.categories().length }} storefront department(s)</p>
        </div>
        <button type="button" class="btn btn--accent" (click)="openCreate()">
          <lucide-icon [img]="Plus" [size]="16" aria-hidden="true" />
          Add Category
        </button>
      </div>

      <div class="card table-card">
        <div class="table-scroll">
          <table class="data-table">
            <thead>
              <tr>
                <th>Category</th>
                <th>Slug</th>
                <th>Description</th>
                <th>Products</th>
                <th class="col-actions">Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (cat of adminStore.categories(); track cat.id) {
                <tr>
                  <td><strong>{{ cat.name }}</strong></td>
                  <td><code>{{ cat.slug }}</code></td>
                  <td class="desc-col">{{ cat.description }}</td>
                  <td>{{ cat.productCount ?? 0 }}</td>
                  <td class="col-actions">
                    <button type="button" class="btn btn--ghost btn--sm" [attr.aria-label]="'Edit ' + cat.name" (click)="openEdit(cat)">
                      <lucide-icon [img]="Pencil" [size]="15" />
                    </button>
                    <button type="button" class="btn btn--ghost btn--sm danger-btn" [attr.aria-label]="'Delete ' + cat.name" (click)="deletingCategory.set(cat)">
                      <lucide-icon [img]="Trash2" [size]="15" />
                    </button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>

      @if (modalOpen()) {
        <div class="modal-backdrop" role="presentation" (click)="modalOpen.set(false)">
          <div class="card modal" role="dialog" aria-modal="true" aria-label="Category form" cdkTrapFocus cdkTrapFocusAutoCapture (click)="$event.stopPropagation()" (keydown.escape)="modalOpen.set(false)">
            <div class="modal__head">
              <h2>{{ editingId() ? 'Edit Category' : 'Add Category' }}</h2>
              <button type="button" class="btn btn--ghost btn--icon" aria-label="Close modal" (click)="modalOpen.set(false)">
                <lucide-icon [img]="X" [size]="18" />
              </button>
            </div>
            <form [formGroup]="form" (ngSubmit)="save()" class="modal-form" novalidate>
              <div class="form-field">
                <label for="cat-name" class="form-field__label">Name <span class="required">*</span></label>
                <input id="cat-name" type="text" formControlName="name" class="form-field__input" />
              </div>
              <div class="form-field">
                <label for="cat-desc" class="form-field__label">Description <span class="required">*</span></label>
                <textarea id="cat-desc" rows="3" formControlName="description" class="form-field__textarea"></textarea>
              </div>
              <div class="form-field">
                <label for="cat-img" class="form-field__label">Image URL <span class="required">*</span></label>
                <input id="cat-img" type="url" formControlName="imageUrl" class="form-field__input" />
              </div>
              <div class="modal__actions">
                <button type="button" class="btn btn--outline" (click)="modalOpen.set(false)">Cancel</button>
                <button type="submit" class="btn btn--primary" [disabled]="form.invalid">Save</button>
              </div>
            </form>
          </div>
        </div>
      }

      @if (deletingCategory(); as cat) {
        <div class="modal-backdrop" role="presentation" (click)="deletingCategory.set(null)">
          <div class="card modal modal--sm" role="alertdialog" aria-modal="true" aria-label="Confirm delete category" cdkTrapFocus cdkTrapFocusAutoCapture (click)="$event.stopPropagation()" (keydown.escape)="deletingCategory.set(null)">
            <h2>Delete Category?</h2>
            <p class="confirm-text">Remove <strong>{{ cat.name }}</strong> from categories?</p>
            <div class="modal__actions">
              <button type="button" class="btn btn--outline" (click)="deletingCategory.set(null)">Cancel</button>
              <button type="button" class="btn btn--danger" (click)="confirmDelete(cat.id)">Delete</button>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: `
    .admin-page { display: flex; flex-direction: column; gap: var(--space-5); }
    .admin-page__head {
      display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: var(--space-4);
      h1 { font-size: var(--text-2xl); color: var(--color-primary-900); }
      p { font-size: var(--text-sm); color: var(--color-text-secondary); margin-top: 2px; }
    }
    .table-card { overflow: hidden; }
    .table-scroll { overflow-x: auto; }
    .data-table {
      width: 100%; border-collapse: collapse; font-size: var(--text-sm);
      th, td { padding: 0.85rem 1rem; text-align: left; border-bottom: 1px solid var(--color-border); }
      th { font-size: var(--text-xs); text-transform: uppercase; color: var(--color-text-muted); background: var(--color-bg); }
    }
    .desc-col { max-width: 340px; color: var(--color-text-secondary); }
    .col-actions { text-align: right; white-space: nowrap; }
    .danger-btn:hover { color: var(--color-danger-600); background: var(--color-danger-50); }
    .modal-backdrop {
      position: fixed; inset: 0; z-index: var(--z-modal);
      background: rgba(15, 23, 42, 0.55); display: grid; place-items: center; padding: var(--space-4);
    }
    .modal {
      width: 100%; max-width: 480px; padding: var(--space-6);
      &--sm { max-width: 400px; }
      &__head { display: flex; justify-content: space-between; align-items: center; margin-bottom: var(--space-4); }
      &__actions { display: flex; justify-content: flex-end; gap: var(--space-3); margin-top: var(--space-5); }
    }
    .modal-form { display: flex; flex-direction: column; gap: var(--space-4); }
    .confirm-text { font-size: var(--text-sm); color: var(--color-text-secondary); margin-top: var(--space-3); }
  `,
})
export class AdminCategoriesComponent implements OnInit {
  protected readonly adminStore = inject(AdminStore);
  private readonly fb = inject(FormBuilder);

  protected readonly modalOpen = signal(false);
  protected readonly editingId = signal<string | null>(null);
  protected readonly deletingCategory = signal<Category | null>(null);

  protected readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required]],
    description: ['', [Validators.required]],
    imageUrl: [
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
      [Validators.required],
    ],
  });

  protected readonly Plus = Plus;
  protected readonly Pencil = Pencil;
  protected readonly Trash2 = Trash2;
  protected readonly X = X;

  ngOnInit(): void {
    if (this.adminStore.categories().length === 0) {
      void this.adminStore.loadDashboardData();
    }
  }

  protected openCreate(): void {
    this.editingId.set(null);
    this.form.reset({
      name: '',
      description: '',
      imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
    });
    this.modalOpen.set(true);
  }

  protected openEdit(cat: Category): void {
    this.editingId.set(cat.id);
    this.form.patchValue({
      name: cat.name,
      description: cat.description,
      imageUrl: cat.imageUrl,
    });
    this.modalOpen.set(true);
  }

  protected async save(): Promise<void> {
    if (this.form.invalid) return;
    const raw = this.form.getRawValue();
    const slug = raw.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const id = this.editingId();
    if (id) {
      await this.adminStore.updateCategory(id, { ...raw, slug });
    } else {
      await this.adminStore.createCategory({ ...raw, slug, icon: 'tag', featured: true });
    }
    this.modalOpen.set(false);
  }

  protected async confirmDelete(id: string): Promise<void> {
    await this.adminStore.deleteCategory(id);
    this.deletingCategory.set(null);
  }
}
