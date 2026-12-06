import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { LucideAngularModule, AlertTriangle, RefreshCw } from 'lucide-angular';

@Component({
  selector: 'app-error-state',
  standalone: true,
  imports: [LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="error-state" role="alert">
      <div class="error-state__icon" aria-hidden="true">
        <lucide-icon [img]="AlertTriangle" [size]="32" />
      </div>
      <h2 class="error-state__title">{{ title() }}</h2>
      <p class="error-state__message">{{ message() }}</p>
      @if (showRetry()) {
        <button type="button" class="btn btn--outline" (click)="retry.emit()">
          <lucide-icon [img]="RefreshCw" [size]="16" />
          Try Again
        </button>
      }
    </div>
  `,
  styles: `
    .error-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      padding: var(--space-10) var(--space-6);
      background: var(--color-danger-50);
      border: 1px solid #fecaca;
      border-radius: var(--radius-xl);

      &__icon {
        color: var(--color-danger-600);
        margin-bottom: var(--space-3);
      }

      &__title {
        font-size: var(--text-lg);
        color: var(--color-danger-700);
        margin-bottom: var(--space-2);
      }

      &__message {
        max-width: 440px;
        font-size: var(--text-sm);
        color: var(--color-text-secondary);
        margin-bottom: var(--space-5);
      }
    }
  `,
})
export class ErrorStateComponent {
  readonly title = input<string>('Something went wrong');
  readonly message = input<string>('Unable to load data right now. Please try again.');
  readonly showRetry = input<boolean>(true);
  readonly retry = output<void>();

  protected readonly AlertTriangle = AlertTriangle;
  protected readonly RefreshCw = RefreshCw;
}
