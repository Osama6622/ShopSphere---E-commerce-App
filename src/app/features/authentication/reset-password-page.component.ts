import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { LucideAngularModule, KeyRound, Eye, EyeOff, CheckCircle2 } from 'lucide-angular';
import {
  passwordMatchValidator,
  strongPasswordValidator,
} from '../../shared/utils/validators.util';
import { AuthStore } from '../../state/auth.store';

@Component({
  selector: 'app-reset-password-page',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="container page-section auth-wrap">
      <div class="auth-card">
        <div class="auth-card__head">
          <div class="auth-icon" aria-hidden="true">
            <lucide-icon [img]="KeyRound" [size]="22" />
          </div>
          <h1>Set a new password</h1>
          <p>Choose a strong password with at least 8 characters, letters, and numbers.</p>
        </div>

        @if (completed()) {
          <div class="sent-box" role="status">
            <lucide-icon [img]="CheckCircle2" [size]="20" aria-hidden="true" />
            <span>Your password has been reset successfully.</span>
          </div>
          <a routerLink="/auth/login" class="btn btn--primary btn--lg btn--full">Return to Sign In</a>
        } @else {
          <form [formGroup]="form" (ngSubmit)="submit()" novalidate class="auth-form">
            <div class="form-field">
              <label for="new-pass" class="form-field__label">New Password <span class="required">*</span></label>
              <div class="password-wrap">
                <input
                  id="new-pass"
                  [type]="showPassword() ? 'text' : 'password'"
                  formControlName="password"
                  class="form-field__input"
                  [class.form-field__input--error]="form.controls.password.invalid && form.controls.password.touched"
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
              @if (form.controls.password.invalid && form.controls.password.touched) {
                <span class="form-field__error">Must be 8+ chars with letters and numbers.</span>
              }
            </div>

            <div class="form-field">
              <label for="confirm-pass" class="form-field__label">Confirm New Password <span class="required">*</span></label>
              <input
                id="confirm-pass"
                [type]="showPassword() ? 'text' : 'password'"
                formControlName="confirmPassword"
                class="form-field__input"
                [class.form-field__input--error]="form.hasError('passwordMismatch') && form.controls.confirmPassword.touched"
              />
              @if (form.hasError('passwordMismatch') && form.controls.confirmPassword.touched) {
                <span class="form-field__error">Passwords do not match.</span>
              }
            </div>

            <button type="submit" class="btn btn--accent btn--lg btn--full" [disabled]="authStore.loading()">
              {{ authStore.loading() ? 'Updating...' : 'Reset Password' }}
            </button>
          </form>
        }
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
      border-radius: var(--radius-xl); background: var(--color-accent-50);
      color: var(--color-accent-600); margin: 0 auto var(--space-3);
    }
    .auth-form { display: flex; flex-direction: column; gap: var(--space-4); }
    .password-wrap { position: relative; input { padding-right: 42px; } }
    .password-toggle {
      position: absolute; right: 8px; top: 50%; transform: translateY(-50%);
      border: 0; background: transparent; color: var(--color-text-muted); padding: 4px;
    }
    .sent-box {
      display: flex; align-items: center; gap: var(--space-3); padding: var(--space-4);
      border-radius: var(--radius-lg); background: var(--color-success-50);
      color: var(--color-success-700); font-size: var(--text-sm); font-weight: 500;
    }
  `,
})
export class ResetPasswordPageComponent {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  protected readonly authStore = inject(AuthStore);

  protected readonly showPassword = signal(false);
  protected readonly completed = signal(false);

  protected readonly form = this.fb.nonNullable.group(
    {
      password: ['', [Validators.required, strongPasswordValidator()]],
      confirmPassword: ['', [Validators.required]],
    },
    { validators: [passwordMatchValidator('password', 'confirmPassword')] },
  );

  protected readonly KeyRound = KeyRound;
  protected readonly Eye = Eye;
  protected readonly EyeOff = EyeOff;
  protected readonly CheckCircle2 = CheckCircle2;

  protected async submit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const token = this.route.snapshot.queryParamMap.get('token') ?? 'demo-token';
    const ok = await this.authStore.resetPassword(token, this.form.controls.password.value);
    if (ok) {
      this.completed.set(true);
    }
  }
}
