import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HeaderComponent } from '../header/header.component';
import { FooterComponent } from '../footer/footer.component';
import { LoadingService } from '../../core/services/loading.service';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [RouterOutlet, HeaderComponent, FooterComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a href="#main-content" class="skip-link">Skip to main content</a>
    @if (loading.isLoading()) {
      <div class="top-progress" role="progressbar" aria-label="Loading"></div>
    }
    <div class="shell">
      <app-header />
      <main id="main-content" class="shell__main">
        <router-outlet />
      </main>
      <app-footer />
    </div>
  `,
  styles: `
    .shell {
      min-height: 100dvh;
      display: flex;
      flex-direction: column;

      &__main {
        flex: 1;
      }
    }

    .top-progress {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      height: 3px;
      z-index: 100;
      background: linear-gradient(90deg, var(--color-accent-500), var(--color-primary-500), var(--color-accent-500));
      background-size: 200% 100%;
      animation: progress-slide 1.1s linear infinite;
    }

    @keyframes progress-slide {
      from { background-position: 200% 0; }
      to { background-position: -200% 0; }
    }
  `,
})
export class MainLayoutComponent {
  protected readonly loading = inject(LoadingService);
}
