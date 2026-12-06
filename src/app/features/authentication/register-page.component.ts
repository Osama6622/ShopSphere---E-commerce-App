import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { LucideAngularModule, Eye, EyeOff, UserPlus } from 'lucide-angular';
import {
  passwordMatchValidator,
  strongPasswordValidator,
} from '../../shared/utils/validators.util';
import { AuthStore } from '../../state/auth.store';

@Component({
  selector: 'app-register-page',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, LucideAngularModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="container page-section auth-wrap">
      <div class="auth-card">
        <div class="auth-card__head">
          <div class="auth-icon" aria-hidden="true">
            <lucide-icon [img]="UserPlus" [size]="22" />
          </div>
          <h1>Create your account</h1>
          <p>Join ShopSphere for faster checkout, order tracking, and saved wishlists.</p>
        </div>

        <form [formGroup]="form" (ngSubmit)="submit()" novalidate class="auth-form">
          <div class="two-col">
            <div class="form-field">
              <label for="reg-first" class="form-field__label">First Name <span class="required">*</span></label>
              <input
                id="reg-first"
                type="text"
                formControlName="firstName"
                class="form-field__input"
                [class.form-field__input--error]="isInvalid('firstName')"
              />
              @if (isInvalid('firstName')) {
                <span class="form-field__error">Required.</span>
              }
            </div>

            <div class="form-field">
              <label for="reg-last" class="form-field__label">Last Name <span class="required">*</span></label>
              <input
                id="reg-last"
                type="text"
                formControlName="lastName"
                class="form-field__input"
                [class.form-field__input--error]="isInvalid('lastName')"
              />
              @if (isInvalid('lastName')) {
                <span class="form-field__error">Required.</span>
              }
            </div>
          </div>

          <div class="form-field">
            <label for="reg-email" class="form-field__label">Email Address <span class="required">*</span></label>
            <input
              id="reg-email"
              type="email"
              formControlName="email"
              class="form-field__input"
              [class.form-field__input--error]="isInvalid('email')"
            />
            @if (isInvalid('email')) {
              <span class="form-field__error">Enter a valid email address.</span>
            }
          </div>

          <div class="form-field">
            <label for="reg-password" class="form-field__label">Password <span class="required">*</span></label>
            <div class="password-wrap">
              <input
                id="reg-password"
                [type]="showPassword() ? 'text' : 'password'"
                formControlName="password"
                class="form-field__input"
                [class.form-field__input--error]="isInvalid('password')"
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
              <span class="form-field__error">
                Use at least 8 characters including letters and numbers.
              </span>
            }
          </div>

          <div class="form-field">
            <label for="reg-confirm" class="form-field__label">Confirm Password <span class="required">*</span></label>
            <input
              id="reg-confirm"
              [type]="showPassword() ? 'text' : 'password'"
              formControlName="confirmPassword"
              class="form-field__input"
              [class.form-field__input--error]="
                (form.hasError('passwordMismatch') || isInvalid('confirmPassword')) &&
                form.controls.confirmPassword.touched
              "
            />
            @if (form.hasError('passwordMismatch') && form.controls.confirmPassword.touched) {
              <span class="form-field__error">Passwords do not match.</span>
            }
          </div>

          <button
            type="submit"
            class="btn btn--accent btn--lg btn--full"
            [disabled]="authStore.loading()"
          >
            {{ authStore.loading() ? 'Creating account...' : 'Create Account' }}
          </button>
        </form>

        <p class="auth-footer">
          Already have an account?
          <a routerLink="/auth/login" class="auth-link">Sign in</a>
        </p>
      </div>
    </section>
  `,
  styles: `
    @use 'mixins' as *;

    .auth-wrap { display: grid; place-items: center; min-height: 70vh; }
    .auth-card {
      @include card-surface;
      width: 100%;
      max-width: 480px;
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
      background: var(--color-accent-50);
      color: var(--color-accent-600);
      margin: 0 auto var(--space-3);
    }
    .auth-form { display: flex; flex-direction: column; gap: var(--space-4); }
    .two-col { display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-3); }
    .password-wrap { position: relative; input { padding-right: 42px; } }
    .password-toggle {
      position: absolute; right: 8px; top: 50%; transform: translateY(-50%);
      border: 0; background: transparent; color: var(--color-text-muted); padding: 4px;
    }
    .auth-link { font-weight: 600; color: var(--color-accent-600); &:hover { text-decoration: underline; } }
    .auth-footer { text-align: center; font-size: var(--text-sm); color: var(--color-text-secondary); }
  `,
})
export class RegisterPageComponent {
  private readonly fb = inject(FormBuilder);
  protected readonly authStore = inject(AuthStore);
  private readonly router = inject(Router);

  protected readonly showPassword = signal(false);

  protected readonly form = this.fb.nonNullable.group(
    {
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      lastName: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, strongPasswordValidator()]],
      confirmPassword: ['', [Validators.required]],
    },
    { validators: [passwordMatchValidator('password', 'confirmPassword')] },
  );

  protected readonly Eye = Eye;
  protected readonly EyeOff = EyeOff;
  protected readonly UserPlus = UserPlus;

  protected isInvalid(name: keyof typeof this.form.controls): boolean {
    const ctrl = this.form.controls[name];
    return ctrl.invalid && ctrl.touched;
  }

  protected async submit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { firstName, lastName, email, password } = this.form.getRawValue();
    const ok = await this.authStore.register({ firstName, lastName, email, password });
    if (ok) {
      void this.router.navigate(['/profile']);
    }
  }
}
