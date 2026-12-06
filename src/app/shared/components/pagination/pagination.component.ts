import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { LucideAngularModule, ChevronLeft, ChevronRight } from 'lucide-angular';

@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (totalPages() > 1) {
      <nav class="pagination" aria-label="Pagination">
        <button
          type="button"
          class="pagination__btn"
          [disabled]="currentPage() <= 1"
          aria-label="Previous page"
          (click)="goTo(currentPage() - 1)"
        >
          <lucide-icon [img]="ChevronLeft" [size]="16" />
          <span class="pagination__label">Prev</span>
        </button>

        <div class="pagination__pages">
          @for (page of pages(); track page) {
            <button
              type="button"
              class="pagination__page"
              [class.active]="page === currentPage()"
              [attr.aria-current]="page === currentPage() ? 'page' : null"
              (click)="goTo(page)"
            >
              {{ page }}
            </button>
          }
        </div>

        <button
          type="button"
          class="pagination__btn"
          [disabled]="currentPage() >= totalPages()"
          aria-label="Next page"
          (click)="goTo(currentPage() + 1)"
        >
          <span class="pagination__label">Next</span>
          <lucide-icon [img]="ChevronRight" [size]="16" />
        </button>
      </nav>
    }
  `,
  styles: `
    .pagination {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: var(--space-2);
      margin-top: var(--space-8);

      &__pages {
        display: flex;
        align-items: center;
        gap: var(--space-1);
      }

      &__btn,
      &__page {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: var(--space-1);
        min-width: 38px;
        height: 38px;
        padding: 0 var(--space-3);
        border: 1px solid var(--color-border-strong);
        border-radius: var(--radius-md);
        background: var(--color-surface);
        font-size: var(--text-sm);
        font-weight: 500;
        color: var(--color-text);
        transition: all var(--transition-fast);

        &:hover:not(:disabled):not(.active) {
          border-color: var(--color-primary-900);
          background: var(--color-surface-subtle);
        }

        &:disabled {
          opacity: 0.45;
          cursor: not-allowed;
        }

        &.active {
          background: var(--color-primary-900);
          border-color: var(--color-primary-900);
          color: var(--color-text-inverse);
          font-weight: 600;
        }
      }
    }
  `,
})
export class PaginationComponent {
  readonly currentPage = input.required<number>();
  readonly totalPages = input.required<number>();
  readonly pageChange = output<number>();

  protected readonly ChevronLeft = ChevronLeft;
  protected readonly ChevronRight = ChevronRight;

  protected readonly pages = computed(() =>
    Array.from({ length: this.totalPages() }, (_, idx) => idx + 1),
  );

  protected goTo(page: number): void {
    if (page >= 1 && page <= this.totalPages() && page !== this.currentPage()) {
      this.pageChange.emit(page);
    }
  }
}
