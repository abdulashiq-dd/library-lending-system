
import { inject } from '@angular/core';

import {
  HttpErrorResponse,
  HttpInterceptorFn
} from '@angular/common/http';

import { Router } from '@angular/router';

import { catchError, throwError } from 'rxjs';

import { AuthService } from '../services/auth.service';

import { API_BASE_URL } from '../constants/api.constants';

export const authInterceptor: HttpInterceptorFn = (req, next) => {

  const authService = inject(AuthService);

  const router = inject(Router);

  const token = authService.getToken();

  const isBackendApi =
    req.url.startsWith(`${API_BASE_URL}/`);

  const isPublicApi =
    req.url === `${API_BASE_URL}/auth/login` ||
    req.url === `${API_BASE_URL}/auth/register`;

  const isMeApi =
    req.url === `${API_BASE_URL}/auth/me`;

  if (!isBackendApi || isPublicApi) {
    return next(req);
  }

  const authReq = token
    ? req.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      })
    : req;

  return next(authReq).pipe(

    catchError((error: HttpErrorResponse) => {

      if (
        error.status === 401 &&
        authService.getToken() === token
      ) {

        authService.logout();

        if (!isMeApi) {

          router.navigate(['/login'], {
            replaceUrl: true
          });

        }

      }

      return throwError(() => error);

    })

  );

};
