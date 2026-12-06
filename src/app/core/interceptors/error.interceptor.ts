import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { NotificationService } from '../services/notification.service';
import { ApiError } from '../models';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const notifications = inject(NotificationService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      const apiError: ApiError = {
        status: error.status || 500,
        code: (error.error as Partial<ApiError> | null)?.code ?? 'HTTP_ERROR',
        message:
          (error.error as Partial<ApiError> | null)?.message ??
          error.message ??
          'An unexpected error occurred. Please try again.',
      };

      // Suppress global toast for 404 lookups or when explicitly silenced
      if (!req.headers.has('X-Silent-Error') && apiError.status !== 404) {
        notifications.error('Request Failed', apiError.message);
      }

      return throwError(() => apiError);
    }),
  );
};
