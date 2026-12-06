import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  provideRouter,
  Router,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { AuthApiService } from '../auth/auth-api.service';
import { SEED_USERS } from '../mock-data/users.seed';
import { AuthStore } from '../../state/auth.store';
import { adminGuard, authGuard, guestGuard } from './auth.guards';

describe('Authentication & Role Guards', () => {
  let authStore: AuthStore;
  let router: Router;

  const mockRoute = {} as ActivatedRouteSnapshot;
  const mockState = (url: string) => ({ url }) as RouterStateSnapshot;

  beforeEach(() => {
    window.localStorage.clear();
    const authApiMock = {
      login: vi.fn(({ email }: { email: string }) => {
        const user = SEED_USERS.find((u) => u.email === email)!;
        return of({
          user,
          token: 'demo-token',
          expiresAt: new Date(Date.now() + 60_000).toISOString(),
        });
      }),
    };

    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: AuthApiService, useValue: authApiMock }],
    });

    authStore = TestBed.inject(AuthStore);
    router = TestBed.inject(Router);
  });

  it('redirects unauthenticated users from authGuard to /auth/login with returnUrl', () => {
    const result = TestBed.runInInjectionContext(() => authGuard(mockRoute, mockState('/profile')));
    expect(result instanceof UrlTree).toBe(true);
    expect(router.serializeUrl(result as UrlTree)).toBe('/auth/login?returnUrl=%2Fprofile');
  });

  it('allows authenticated users through authGuard and redirects them away from guestGuard', async () => {
    await authStore.login({ email: 'customer@shopsphere.demo', password: 'Customer123!' });

    const authResult = TestBed.runInInjectionContext(() =>
      authGuard(mockRoute, mockState('/profile')),
    );
    expect(authResult).toBe(true);

    const guestResult = TestBed.runInInjectionContext(() =>
      guestGuard(mockRoute, mockState('/auth/login')),
    );
    expect(guestResult instanceof UrlTree).toBe(true);
    expect(router.serializeUrl(guestResult as UrlTree)).toBe('/profile');
  });

  it('blocks non-admin users from adminGuard and permits admin users', async () => {
    await authStore.login({ email: 'customer@shopsphere.demo', password: 'Customer123!' });
    const denied = TestBed.runInInjectionContext(() => adminGuard(mockRoute, mockState('/admin')));
    expect(denied instanceof UrlTree).toBe(true);
    expect(router.serializeUrl(denied as UrlTree)).toBe('/');

    authStore.logout();
    await authStore.login({ email: 'admin@shopsphere.demo', password: 'Admin123!' });
    const allowed = TestBed.runInInjectionContext(() => adminGuard(mockRoute, mockState('/admin')));
    expect(allowed).toBe(true);
  });
});
