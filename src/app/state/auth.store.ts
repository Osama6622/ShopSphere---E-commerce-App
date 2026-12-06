import { computed, inject, Injectable, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { AuthApiService } from '../core/auth/auth-api.service';
import { AUTH_SESSION_STORAGE_KEY } from '../core/interceptors/auth.interceptor';
import { AuthSession, LoginPayload, RegisterPayload, User } from '../core/models';
import { NotificationService } from '../core/services/notification.service';
import { StorageService } from '../core/services/storage.service';

/**
 * Signal-based authentication state store.
 * Persists only non-sensitive demo session metadata (user profile + demo token marker),
 * never raw passwords or credentials.
 */
@Injectable({ providedIn: 'root' })
export class AuthStore {
  private readonly authApi = inject(AuthApiService);
  private readonly storage = inject(StorageService);
  private readonly notifications = inject(NotificationService);

  private readonly _session = signal<AuthSession | null>(this.loadValidSession());
  private readonly _loading = signal(false);

  readonly session = this._session.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly user = computed(() => this._session()?.user ?? null);
  readonly isAuthenticated = computed(() => this._session() !== null);
  readonly isAdmin = computed(() => this._session()?.user.role === 'admin');
  readonly fullName = computed(() => {
    const u = this.user();
    return u ? `${u.firstName} ${u.lastName}`.trim() : '';
  });

  async login(payload: LoginPayload): Promise<boolean> {
    this._loading.set(true);
    try {
      const session = await firstValueFrom(this.authApi.login(payload));
      this._session.set(session);
      this.storage.set(AUTH_SESSION_STORAGE_KEY, session);
      this.notifications.success('Welcome back', `Signed in as ${session.user.firstName}.`);
      return true;
    } catch {
      return false;
    } finally {
      this._loading.set(false);
    }
  }

  async register(payload: RegisterPayload): Promise<boolean> {
    this._loading.set(true);
    try {
      const session = await firstValueFrom(this.authApi.register(payload));
      this._session.set(session);
      this.storage.set(AUTH_SESSION_STORAGE_KEY, session);
      this.notifications.success('Account created', `Welcome to ShopSphere, ${session.user.firstName}!`);
      return true;
    } catch {
      return false;
    } finally {
      this._loading.set(false);
    }
  }

  async requestPasswordReset(email: string): Promise<boolean> {
    this._loading.set(true);
    try {
      await firstValueFrom(this.authApi.forgotPassword(email));
      this.notifications.success('Reset email sent', 'Check your inbox for instructions.');
      return true;
    } catch {
      return false;
    } finally {
      this._loading.set(false);
    }
  }

  async resetPassword(token: string, newPassword: string): Promise<boolean> {
    this._loading.set(true);
    try {
      await firstValueFrom(this.authApi.resetPassword(token, newPassword));
      this.notifications.success('Password updated', 'You can now sign in with your new password.');
      return true;
    } catch {
      return false;
    } finally {
      this._loading.set(false);
    }
  }

  updateCurrentUser(updated: User): void {
    const current = this._session();
    if (!current) return;
    const nextSession: AuthSession = { ...current, user: updated };
    this._session.set(nextSession);
    this.storage.set(AUTH_SESSION_STORAGE_KEY, nextSession);
  }

  logout(): void {
    this._session.set(null);
    this.storage.remove(AUTH_SESSION_STORAGE_KEY);
    this.notifications.info('Signed out', 'You have been signed out of your account.');
  }

  private loadValidSession(): AuthSession | null {
    const saved = this.storage.get<AuthSession | null>(AUTH_SESSION_STORAGE_KEY, null);
    if (!saved) return null;
    if (new Date(saved.expiresAt).getTime() <= Date.now()) {
      this.storage.remove(AUTH_SESSION_STORAGE_KEY);
      return null;
    }
    return saved;
  }
}
