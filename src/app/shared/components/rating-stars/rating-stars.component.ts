import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { LucideAngularModule, Star } from 'lucide-angular';

@Component({
  selector: 'app-rating-stars',
  standalone: true,
  imports: [LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="rating" [attr.aria-label]="'Rated ' + rating() + ' out of 5 stars'">
      <div class="rating__stars" aria-hidden="true">
        @for (star of stars; track star) {
          <lucide-icon
            [img]="Star"
            [size]="size()"
            [class.filled]="star <= filledCount()"
            class="rating__star"
          />
        }
      </div>
      @if (showValue()) {
        <span class="rating__value">{{ rating().toFixed(1) }}</span>
      }
      @if (reviewCount() !== undefined) {
        <span class="rating__count">({{ reviewCount() }})</span>
      }
    </div>
  `,
  styles: `
    .rating {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;

      &__stars {
        display: inline-flex;
        align-items: center;
        gap: 2px;
      }

      &__star {
        color: var(--color-border-strong);

        &.filled {
          color: #f59e0b;
          fill: #f59e0b;
        }
      }

      &__value {
        font-size: var(--text-xs);
        font-weight: 600;
        color: var(--color-text);
      }

      &__count {
        font-size: var(--text-xs);
        color: var(--color-text-muted);
      }
    }
  `,
})
export class RatingStarsComponent {
  readonly rating = input.required<number>();
  readonly reviewCount = input<number | undefined>(undefined);
  readonly size = input<number>(14);
  readonly showValue = input<boolean>(true);

  protected readonly stars = [1, 2, 3, 4, 5];
  protected readonly filledCount = computed(() => Math.round(this.rating()));
  protected readonly Star = Star;
}
