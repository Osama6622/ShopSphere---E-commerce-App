import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { LucideAngularModule, Eye, EyeOff, Lock, Info } from 'lucide-angular';
import { DEMO_CREDENTIALS } from '../../core/mock-data/users.seed';
import { AuthStore } from '../../state/auth.store';

@Component({
  selector: 'app-login-page',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="container page-section auth-wrap">
      <div class="auth-card">
        <div class="auth-card__head">
          <div class="auth-icon" aria-hidden="true">
            <lucide-icon [img]="Lock" [size]="22" />
          </div>
          <h1>Sign in to ShopSphere</h1>
          <p>Access your orders, saved addresses, and wishlist.</p>
        </div>

        <div class="demo-banner" role="note">
          <lucide-icon [img]="Info" [size]="16" aria-hidden="true" />
          <div>
            <strong>Demo Authentication Only</strong>
            <p>No real passwords are stored. Quick-fill a demo account:</p>
            <div class="demo-banner__btns">
              <button type="button" class="btn btn--outline btn--sm" (click)="fillDemo('customer')">
                Customer Demo
              </button>
              <button type="button" class="btn btn--outline btn--sm" (click)="fillDemo('admin')">
                Admin Demo
              </button>
            </div>
          </div>
        </div>

        <form [formGroup]="form" (ngSubmit)="submit()" novalidate class="auth-form">
          <div class="form-field">
            <label for="login-email" class="form-field__label">
              Email Address <span class="required">*</span>
            </label>
            <input
              id="login-email"
              type="email"
              formControlName="email"
              autocomplete="email"
              class="form-field__input"
              [class.form-field__input--error]="isInvalid('email')"
              placeholder="you@example.com"
            />
            @if (isInvalid('email')) {
              <span class="form-field__error" role="alert">Please enter a valid email address.</span>
            }
          </div>

          <div class="form-field">
            <div class="label-row">
              <label for="login-password" class="form-field__label">
                Password <span class="required">*</span>
              </label>
              <a routerLink="/auth/forgot-password" class="auth-link">Forgot password?</a>
            </div>
            <div class="password-wrap">
              <input
                id="login-password"
                [type]="showPassword() ? 'text' : 'password'"
                formControlName="password"
                autocomplete="current-password"
                class="form-field__input"
                [class.form-field__input--error]="isInvalid('password')"
                placeholder="Enter your password"
              />
              <button
                type="button"
                class="password-toggle"
                [attr.aria-label]="showPassword() ? 'Hide password' : 'Show password'"
                (click)="showPassword.set(!showPassword())"
              >
                <lucide-icon [img]="showPassword() ? EyeOff : Eye" [size]="17" />
              </button>
            </div>
            @if (isInvalid('password')) {
              <span class="form-field__error" role="alert">
                Password must be at least 6 characters.
              </span>
            }
          </div>

          <label class="checkbox-row">
            <input type="checkbox" formControlName="rememberMe" />
            <span>Keep me signed in on this device</span>
          </label>

          <button
            type="submit"
            class="btn btn--primary btn--lg btn--full"
            [disabled]="authStore.loading()"
          >
            {{ authStore.loading() ? 'Signing in...' : 'Sign In' }}
          </button>
        </form>

        <p class="auth-footer">
          New to ShopSphere?
          <a routerLink="/auth/register" class="auth-link">Create an account</a>
        </p>
      </div>
    </section>
  `,
  styles: `
    @use 'mixins' as *;

    .auth-wrap {
      display: grid;
      place-items: center;
      min-height: 70vh;
    }

    .auth-card {
      @include card-surface;
      width: 100%;
      max-width: 460px;
      padding: var(--space-8);
      display: flex;
      flex-direction: column;
      gap: var(--space-6);

      &__head {
        text-align: center;
        h1 { font-size: var(--text-2xl); color: var(--color-primary-900); }
        p { font-size: var(--text-sm); color: var(--color-text-secondary); margin-top: var(--space-1); }
      }
    }

    .auth-icon {
      display: inline-grid;
      place-items: center;
      width: 48px;
      height: 48px;
      border-radius: var(--radius-xl);
      background: var(--color-primary-50);
      color: var(--color-primary-900);
      margin: 0 auto var(--space-3);
    }

    .demo-banner {
      display: flex;
      align-items: flex-start;
      gap: var(--space-3);
      padding: var(--space-3) var(--space-4);
      border-radius: var(--radius-lg);
      background: var(--color-primary-50);
      border: 1px solid var(--color-primary-200);
      font-size: var(--text-xs);
      color: var(--color-primary-900);

      p { color: var(--color-text-secondary); margin-top: 2px; }

      &__btns {
        display: flex;
        flex-wrap: wrap;
        gap: var(--space-2);
        margin-top: var(--space-2);
      }
    }

    .auth-form {
      display: flex;
      flex-direction: column;
      gap: var(--space-4);
    }

    .label-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .password-wrap {
      position: relative;
      input { padding-right: 42px; }
    }

    .password-toggle {
      position: absolute;
      right: 8px;
      top: 50%;
      transform: translateY(-50%);
      border: 0;
      background: transparent;
      color: var(--color-text-muted);
      padding: 4px;
    }

    .checkbox-row {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      font-size: var(--text-sm);
      color: var(--color-text-secondary);
      cursor: pointer;
    }

    .auth-link {
      font-size: var(--text-xs);
      font-weight: 600;
      color: var(--color-accent-600);
      &:hover { text-decoration: underline; }
    }

    .auth-footer {
      text-align: center;
      font-size: var(--text-sm);
      color: var(--color-text-secondary);
      .auth-link { font-size: var(--text-sm); }
    }
  `,
})
export class LoginPageComponent {
  private readonly fb = inject(FormBuilder);
  protected readonly authStore = inject(AuthStore);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  protected readonly showPassword = signal(false);

  protected readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    rememberMe: [true],
  });

  protected readonly Eye = Eye;
  protected readonly EyeOff = EyeOff;
  protected readonly Lock = Lock;
  protected readonly Info = Info;

  protected isInvalid(name: 'email' | 'password'): boolean {
    const ctrl = this.form.controls[name];
    return ctrl.invalid && ctrl.touched;
  }

  protected fillDemo(role: 'customer' | 'admin'): void {
    const creds = DEMO_CREDENTIALS[role];
    this.form.patchValue({
      email: creds.email,
      password: creds.passwordHint,
    });
  }

  protected async submit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const ok = await this.authStore.login(this.form.getRawValue());
    if (ok) {
      const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
      const target = returnUrl || (this.authStore.isAdmin() ? '/admin' : '/profile');
      void this.router.navigateByUrl(target);
    }
  }
}
