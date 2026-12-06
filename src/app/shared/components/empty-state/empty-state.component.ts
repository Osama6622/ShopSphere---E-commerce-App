import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideAngularModule, PackageOpen } from 'lucide-angular';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [RouterLink, LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="empty-state" role="status">
      <div class="empty-state__icon" aria-hidden="true">
        <lucide-icon [img]="PackageOpen" [size]="36" />
      </div>
      <h2 class="empty-state__title">{{ title() }}</h2>
      @if (description()) {
        <p class="empty-state__description">{{ description() }}</p>
      }
      @if (actionLabel()) {
        @if (actionLink()) {
          <a [routerLink]="actionLink()" class="btn btn--primary">{{ actionLabel() }}</a>
        } @else {
          <button type="button" class="btn btn--primary" (click)="action.emit()">
            {{ actionLabel() }}
          </button>
        }
      }
    </div>
  `,
  styles: `
    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      padding: var(--space-12) var(--space-6);
      background: var(--color-surface);
      border: 1px dashed var(--color-border-strong);
      border-radius: var(--radius-xl);

      &__icon {
        display: grid;
        place-items: center;
        width: 72px;
        height: 72px;
        border-radius: var(--radius-full);
        background: var(--color-primary-50);
        color: var(--color-primary-900);
        margin-bottom: var(--space-4);
      }

      &__title {
        font-size: var(--text-xl);
        margin-bottom: var(--space-2);
      }

      &__description {
        max-width: 420px;
        color: var(--color-text-secondary);
        font-size: var(--text-sm);
        margin-bottom: var(--space-6);
      }
    }
  `,
})
export class EmptyStateComponent {
  readonly title = input.required<string>();
  readonly description = input<string>('');
  readonly actionLabel = input<string>('');
  readonly actionLink = input<string | null>(null);
  readonly action = output<void>();

  protected readonly PackageOpen = PackageOpen;
}
