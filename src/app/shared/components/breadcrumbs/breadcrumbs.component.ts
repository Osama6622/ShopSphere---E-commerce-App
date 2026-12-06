import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideAngularModule, ChevronRight } from 'lucide-angular';

export interface BreadcrumbItem {
  label: string;
  link?: string;
}

@Component({
  selector: 'app-breadcrumbs',
  standalone: true,
  imports: [RouterLink, LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav class="breadcrumbs" aria-label="Breadcrumb">
      <ol class="breadcrumbs__list">
        @for (item of items(); track item.label; let last = $last) {
          <li class="breadcrumbs__item">
            @if (!last && item.link) {
              <a [routerLink]="item.link" class="breadcrumbs__link">{{ item.label }}</a>
              <lucide-icon [img]="ChevronRight" [size]="14" class="breadcrumbs__sep" aria-hidden="true" />
            } @else {
              <span class="breadcrumbs__current" aria-current="page">{{ item.label }}</span>
            }
          </li>
        }
      </ol>
    </nav>
  `,
  styles: `
    .breadcrumbs {
      margin-bottom: var(--space-5);

      &__list {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--space-2);
        list-style: none;
        margin: 0;
        padding: 0;
        font-size: var(--text-xs);
      }

      &__item {
        display: inline-flex;
        align-items: center;
        gap: var(--space-2);
      }

      &__link {
        color: var(--color-text-muted);
        transition: color var(--transition-fast);
        &:hover {
          color: var(--color-primary-900);
        }
      }

      &__sep {
        color: var(--color-border-strong);
      }

      &__current {
        color: var(--color-text);
        font-weight: 600;
      }
    }
  `,
})
export class BreadcrumbsComponent {
  readonly items = input.required<BreadcrumbItem[]>();
  protected readonly ChevronRight = ChevronRight;
}
