import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { LucideAngularModule, CheckCircle2, AlertCircle, Info, AlertTriangle, X } from 'lucide-angular';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="toast-region" aria-live="polite" aria-atomic="false">
      @for (toast of notifications.toasts(); track toast.id) {
        <div
          class="toast"
          [class]="'toast toast--' + toast.variant"
          role="status"
        >
          <span class="toast__icon" aria-hidden="true">
            @switch (toast.variant) {
              @case ('success') {
                <lucide-icon [img]="CheckCircle2" [size]="18" />
              }
              @case ('error') {
                <lucide-icon [img]="AlertCircle" [size]="18" />
              }
              @case ('warning') {
                <lucide-icon [img]="AlertTriangle" [size]="18" />
              }
              @default {
                <lucide-icon [img]="Info" [size]="18" />
              }
            }
          </span>
          <div class="toast__body">
            <p class="toast__title">{{ toast.title }}</p>
            @if (toast.message) {
              <p class="toast__message">{{ toast.message }}</p>
            }
          </div>
          <button
            type="button"
            class="toast__close"
            aria-label="Dismiss notification"
            (click)="notifications.dismiss(toast.id)"
          >
            <lucide-icon [img]="X" [size]="16" />
          </button>
        </div>
      }
    </div>
  `,
  styles: `
    .toast-region {
      position: fixed;
      right: var(--space-4);
      bottom: var(--space-4);
      z-index: var(--z-toast);
      display: flex;
      flex-direction: column;
      gap: var(--space-3);
      max-width: 380px;
      width: calc(100vw - 2rem);
      pointer-events: none;
    }

    .toast {
      pointer-events: auto;
      display: flex;
      align-items: flex-start;
      gap: var(--space-3);
      padding: var(--space-3) var(--space-4);
      background: var(--color-surface);
      border: 1px solid var(--color-border);
      border-left: 4px solid var(--color-primary-900);
      border-radius: var(--radius-lg);
      box-shadow: var(--shadow-lg);
      animation: toast-in 200ms ease-out;

      &--success {
        border-left-color: var(--color-success-600);
        .toast__icon { color: var(--color-success-600); }
      }
      &--error {
        border-left-color: var(--color-danger-600);
        .toast__icon { color: var(--color-danger-600); }
      }
      &--warning {
        border-left-color: var(--color-warning-600);
        .toast__icon { color: var(--color-warning-600); }
      }
      &--info {
        border-left-color: var(--color-info-600);
        .toast__icon { color: var(--color-info-600); }
      }

      &__icon {
        flex-shrink: 0;
        margin-top: 2px;
      }

      &__body {
        flex: 1;
        min-width: 0;
      }

      &__title {
        font-size: var(--text-sm);
        font-weight: 600;
        color: var(--color-text);
      }

      &__message {
        margin-top: 2px;
        font-size: var(--text-xs);
        color: var(--color-text-secondary);
      }

      &__close {
        background: transparent;
        border: 0;
        padding: 4px;
        border-radius: var(--radius-sm);
        color: var(--color-text-muted);
        &:hover {
          background: var(--color-surface-subtle);
          color: var(--color-text);
        }
      }
    }

    @keyframes toast-in {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }
  `,
})
export class ToastContainerComponent {
  protected readonly notifications = inject(NotificationService);
  protected readonly CheckCircle2 = CheckCircle2;
  protected readonly AlertCircle = AlertCircle;
  protected readonly Info = Info;
  protected readonly AlertTriangle = AlertTriangle;
  protected readonly X = X;
}
