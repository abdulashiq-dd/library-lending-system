
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import type { CanActivateFn } from '@angular/router';

import { HttpErrorResponse } from '@angular/common/http';

import { map, catchError, of } from 'rxjs';

import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (route) => {

  const authService = inject(AuthService);

  const router = inject(Router);

  const token = authService.getToken();

  if (!token) {

    authService.logout();

    return router.createUrlTree(['/login']);

  }

  return authService.getCurrentUser().pipe(

    map((user) => {

      const requiredRole = route.data['role'];

      if (!user ||
          (user.role !== 'member' &&
           user.role !== 'librarian')) {

        authService.logout();

        return router.createUrlTree(['/login']);

      }

      if (requiredRole && user.role !== requiredRole) {

        return router.createUrlTree([
          `/${user.role}/dashboard`
        ]);

      }

      return true;

    }),

    catchError((error: HttpErrorResponse) => {

      if (error.status === 401) {

        authService.logout();

      }

      return of(
        router.createUrlTree(['/login'])
      );

    })

  );

};
