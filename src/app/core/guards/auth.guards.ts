import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { NotificationService } from '../services/notification.service';
import { AuthStore } from '../../state/auth.store';

export const authGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthStore);
  const router = inject(Router);

  if (auth.isAuthenticated()) {
    return true;
  }

  return router.createUrlTree(['/auth/login'], {
    queryParams: { returnUrl: state.url },
  });
};

export const guestGuard: CanActivateFn = () => {
  const auth = inject(AuthStore);
  const router = inject(Router);

  if (!auth.isAuthenticated()) {
    return true;
  }

  return router.createUrlTree([auth.isAdmin() ? '/admin' : '/profile']);
};

export const adminGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthStore);
  const router = inject(Router);
  const notifications = inject(NotificationService);

  if (auth.isAuthenticated() && auth.isAdmin()) {
    return true;
  }

  if (!auth.isAuthenticated()) {
    notifications.info('Admin sign-in required', 'Sign in with an administrator account to continue.');
    return router.createUrlTree(['/auth/login'], {
      queryParams: { returnUrl: state.url },
    });
  }

  notifications.warning('Access restricted', 'Administrator privileges are required for this area.');
  return router.createUrlTree(['/']);
};
