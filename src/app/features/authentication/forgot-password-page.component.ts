import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { LucideAngularModule, Mail, CheckCircle2 } from 'lucide-angular';
import { AuthStore } from '../../state/auth.store';

@Component({
  selector: 'app-forgot-password-page',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="container page-section auth-wrap">
      <div class="auth-card">
        <div class="auth-card__head">
          <div class="auth-icon" aria-hidden="true">
            <lucide-icon [img]="Mail" [size]="22" />
          </div>
          <h1>Forgot your password?</h1>
          <p>Enter your account email and we'll send a password reset link.</p>
        </div>

        @if (sent()) {
          <div class="sent-box" role="status">
            <lucide-icon [img]="CheckCircle2" [size]="20" aria-hidden="true" />
            <div>
              <strong>Reset link sent</strong>
              <p>In demo mode, you can open the reset password screen directly:</p>
            </div>
          </div>
          <a routerLink="/auth/reset-password" [queryParams]="{ token: 'demo-reset-token' }" class="btn btn--accent btn--full">
            Continue to Reset Password
          </a>
        } @else {
          <form (ngSubmit)="submit()" novalidate class="auth-form">
            <div class="form-field">
              <label for="forgot-email" class="form-field__label">Email Address <span class="required">*</span></label>
              <input
                id="forgot-email"
                type="email"
                [formControl]="emailControl"
                class="form-field__input"
                [class.form-field__input--error]="emailControl.invalid && emailControl.touched"
                placeholder="you@example.com"
              />
              @if (emailControl.invalid && emailControl.touched) {
                <span class="form-field__error">Please enter a valid email address.</span>
              }
            </div>
            <button type="submit" class="btn btn--primary btn--lg btn--full" [disabled]="authStore.loading()">
              {{ authStore.loading() ? 'Sending...' : 'Send Reset Link' }}
            </button>
          </form>
        }

        <p class="auth-footer">
          Remembered your password?
          <a routerLink="/auth/login" class="auth-link">Back to Sign In</a>
        </p>
      </div>
    </section>
  `,
  styles: `
    @use 'mixins' as *;

    .auth-wrap { display: grid; place-items: center; min-height: 65vh; }
    .auth-card {
      @include card-surface;
      width: 100%; max-width: 440px; padding: var(--space-8);
      display: flex; flex-direction: column; gap: var(--space-6);
      &__head {
        text-align: center;
        h1 { font-size: var(--text-2xl); color: var(--color-primary-900); }
        p { font-size: var(--text-sm); color: var(--color-text-secondary); margin-top: var(--space-1); }
      }
    }
    .auth-icon {
      display: inline-grid; place-items: center; width: 48px; height: 48px;
      border-radius: var(--radius-xl); background: var(--color-primary-50);
      color: var(--color-primary-900); margin: 0 auto var(--space-3);
    }
    .auth-form { display: flex; flex-direction: column; gap: var(--space-4); }
    .sent-box {
      display: flex; gap: var(--space-3); padding: var(--space-4);
      border-radius: var(--radius-lg); background: var(--color-success-50);
      color: var(--color-success-700); font-size: var(--text-sm);
      p { margin-top: 2px; font-size: var(--text-xs); }
    }
    .auth-link { font-weight: 600; color: var(--color-accent-600); &:hover { text-decoration: underline; } }
    .auth-footer { text-align: center; font-size: var(--text-sm); color: var(--color-text-secondary); }
  `,
})
export class ForgotPasswordPageComponent {
  protected readonly authStore = inject(AuthStore);
  protected readonly emailControl = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.email],
  });
  protected readonly sent = signal(false);

  protected readonly Mail = Mail;
  protected readonly CheckCircle2 = CheckCircle2;

  protected async submit(): Promise<void> {
    if (this.emailControl.invalid) {
      this.emailControl.markAsTouched();
      return;
    }
    const ok = await this.authStore.requestPasswordReset(this.emailControl.value);
    if (ok) {
      this.sent.set(true);
    }
  }
}
