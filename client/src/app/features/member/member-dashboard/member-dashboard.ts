import {
  Component,
  inject,
  signal,
  computed,
  OnInit
} from '@angular/core';

import { RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { forkJoin, finalize } from 'rxjs';

import { AuthService }
  from '../../../core/services/auth.service';

import { LoanService }
  from '../../../core/services/loan.service';

@Component({
  selector: 'app-member-dashboard',
  imports: [RouterLink],
  templateUrl: './member-dashboard.html',
  styleUrl: './member-dashboard.css'
})
export class MemberDashboard implements OnInit {

  private authService = inject(AuthService);

  private loanService = inject(LoanService);

  user = this.authService.user;

  isLoading = signal(false);

  errorMessage = signal('');

  activeLoans = signal(0);

  returnedLoans = signal(0);

  overdueLoans = signal(0);

  remainingLimit = computed(() =>
    this.user()?.isActive
      ? Math.max(0, 3 - this.activeLoans())
      : 0
  );

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {

    if (this.isLoading()) {
      return;
    }

    this.isLoading.set(true);

    this.errorMessage.set('');

    forkJoin({

      active: this.loanService.getMyLoans({
        status: 'active',
        page: 1,
        limit: 1
      }),

      returned: this.loanService.getMyLoans({
        status: 'returned',
        page: 1,
        limit: 1
      }),

      overdue: this.loanService.getMyLoans({
        status: 'overdue',
        page: 1,
        limit: 1
      })

    })
      .pipe(
        finalize(() => {
          this.isLoading.set(false);
        })
      )
      .subscribe({

        next: (response) => {

          this.activeLoans.set(
            response.active.pagination.totalLoans
          );

          this.returnedLoans.set(
            response.returned.pagination.totalLoans
          );

          this.overdueLoans.set(
            response.overdue.pagination.totalLoans
          );

        },

        error: (error: HttpErrorResponse) => {

          this.errorMessage.set(
            error.error?.message ||
            'Failed to load dashboard.'
          );

        }

      });

  }

}