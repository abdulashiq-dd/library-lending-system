import type { Routes } from '@angular/router';

import { Login } from './features/auth/login/login';
import { Register } from './features/auth/register/register';

import { MemberDashboard } from './features/member/member-dashboard/member-dashboard';

import { LibrarianDashboard } from './features/librarian/librarian-dashboard/librarian-dashboard';

import { BookList } from './features/books/book-list/book-list';

import { authGuard } from './core/guards/auth.guard';
import { guestGuard } from './core/guards/guest.guard';

import { AppLayout } from './layouts/app-layout/app-layout';
import { BookCreate } from './features/books/book-create/book-create';

import { MyLoans } from './features/member/my-loans/my-loans';

import { ManageLoans } from './features/librarian/manage-loans/manage-loans';

import { ManageMembers } from './features/librarian/manage-members/manage-members';
export const routes: Routes = [
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },

  {
    path: 'login',
    component: Login,
    canActivate: [guestGuard],
  },

  {
    path: 'register',
    component: Register,
    canActivate: [guestGuard],
  },

  {
    path: '',
    component: AppLayout,

    children: [
      {
        path: 'member/dashboard',
        component: MemberDashboard,
        canActivate: [authGuard],
        data: { role: 'member' },
      },

      {
        path: 'librarian/dashboard',
        component: LibrarianDashboard,
        canActivate: [authGuard],
        data: { role: 'librarian' },
      },

      {
        path: 'member/books',
        component: BookList,
        canActivate: [authGuard],
        data: { role: 'member' },
      },

      {
        path: 'librarian/books',
        component: BookList,
        canActivate: [authGuard],
        data: { role: 'librarian' },
      },
      {
        path: 'librarian/books/create',
        component: BookCreate,
        canActivate: [authGuard],
        data: {
          role: 'librarian',
        },
      },
      {
        path: 'librarian/books/:id/edit',
        component: BookCreate,
        canActivate: [authGuard],
        data: {
          role: 'librarian',
        },
      },
      {
        path: 'member/loans',
        component: MyLoans,
        canActivate: [authGuard],
        data: {
          role: 'member',
        },
      },
      {
        path: 'librarian/loans',
        component: ManageLoans,
        canActivate: [authGuard],
        data: {
          role: 'librarian',
        },
      },
      {
        path: 'librarian/members',
        component: ManageMembers,
        canActivate: [authGuard],
        data: {
          role: 'librarian',
        },
      },
    ],
  },

  {
    path: '**',
    redirectTo: 'login',
  },
];
