import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { StorageService } from '../services/storage.service';
import { AuthSession } from '../models';

export const AUTH_SESSION_STORAGE_KEY = 'auth_session';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const storage = inject(StorageService);
  const session = storage.get<AuthSession | null>(AUTH_SESSION_STORAGE_KEY, null);

  if (session?.token) {
    const authorizedReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${session.token}`,
      },
    });
    return next(authorizedReq);
  }

  return next(req);
};
