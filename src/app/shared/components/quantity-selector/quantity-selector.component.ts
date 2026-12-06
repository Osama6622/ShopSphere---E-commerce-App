import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { LucideAngularModule, Minus, Plus } from 'lucide-angular';

@Component({
  selector: 'app-quantity-selector',
  standalone: true,
  imports: [LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="qty" role="group" [attr.aria-label]="ariaLabel()">
      <button
        type="button"
        class="qty__btn"
        [disabled]="disabled() || value() <= min()"
        aria-label="Decrease quantity"
        (click)="decrement()"
      >
        <lucide-icon [img]="Minus" [size]="14" />
      </button>
      <span class="qty__value" aria-live="polite">{{ value() }}</span>
      <button
        type="button"
        class="qty__btn"
        [disabled]="disabled() || value() >= max()"
        aria-label="Increase quantity"
        (click)="increment()"
      >
        <lucide-icon [img]="Plus" [size]="14" />
      </button>
    </div>
  `,
  styles: `
    .qty {
      display: inline-flex;
      align-items: center;
      border: 1px solid var(--color-border-strong);
      border-radius: var(--radius-md);
      background: var(--color-surface);
      overflow: hidden;

      &__btn {
        display: grid;
        place-items: center;
        width: 34px;
        height: 34px;
        background: transparent;
        border: 0;
        color: var(--color-text);
        transition: background-color var(--transition-fast);

        &:hover:not(:disabled) {
          background: var(--color-surface-subtle);
        }

        &:disabled {
          opacity: 0.4;
          cursor: not-allowed;
        }
      }

      &__value {
        min-width: 36px;
        text-align: center;
        font-size: var(--text-sm);
        font-weight: 600;
        font-variant-numeric: tabular-nums;
      }
    }
  `,
})
export class QuantitySelectorComponent {
  readonly value = input.required<number>();
  readonly min = input<number>(1);
  readonly max = input<number>(99);
  readonly disabled = input<boolean>(false);
  readonly ariaLabel = input<string>('Quantity selector');
  readonly valueChange = output<number>();

  protected readonly Minus = Minus;
  protected readonly Plus = Plus;

  protected decrement(): void {
    const next = Math.max(this.min(), this.value() - 1);
    if (next !== this.value()) {
      this.valueChange.emit(next);
    }
  }

  protected increment(): void {
    const next = Math.min(this.max(), this.value() + 1);
    if (next !== this.value()) {
      this.valueChange.emit(next);
    }
  }
}
