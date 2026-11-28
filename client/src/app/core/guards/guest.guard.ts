
import { inject } from '@angular/core';

import { CanActivateFn, Router } from '@angular/router';

import { map, catchError, of } from 'rxjs';

import { AuthService } from '../services/auth.service';

export const guestGuard: CanActivateFn = () => {

  const authService = inject(AuthService);

  const router = inject(Router);

  const token = authService.getToken();

  if (!token) {
    return true;
  }

  return authService.getCurrentUser().pipe(

    map((user) => {

      if (user?.role === 'member') {

        return router.createUrlTree([
          '/member/dashboard'
        ]);

      }

      if (user?.role === 'librarian') {

        return router.createUrlTree([
          '/librarian/dashboard'
        ]);

      }

      authService.logout();

      return true;

    }),

    catchError(() => {

      return of(true);

    })

  );

};
