
import type { Routes } from '@angular/router';

import { Login } from './features/auth/login/login';

import { Register } from './features/auth/register/register';

import { MemberDashboard }
  from './features/member/member-dashboard/member-dashboard';

import { LibrarianDashboard }
  from './features/librarian/librarian-dashboard/librarian-dashboard';

import { authGuard } from './core/guards/auth.guard';

import { guestGuard } from './core/guards/guest.guard';

export const routes: Routes = [

  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },

  {
    path: 'login',
    component: Login,
    canActivate: [guestGuard]
  },

  {
    path: 'register',
    component: Register,
    canActivate: [guestGuard]
  },

  {
    path: 'member/dashboard',
    component: MemberDashboard,
    canActivate: [authGuard],
    data: {
      role: 'member'
    }
  },

  {
    path: 'librarian/dashboard',
    component: LibrarianDashboard,
    canActivate: [authGuard],
    data: {
      role: 'librarian'
    }
  },

  {
    path: '**',
    redirectTo: 'login'
  }

];
