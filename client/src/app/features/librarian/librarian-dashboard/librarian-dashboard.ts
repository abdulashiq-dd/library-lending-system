import {
  Component,
  inject,
  signal,
  OnInit
} from '@angular/core';

import { RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { forkJoin, finalize } from 'rxjs';

import { AuthService }
  from '../../../core/services/auth.service';

import { BookService }
  from '../../../core/services/book.service';

import { LoanService }
  from '../../../core/services/loan.service';

import { MemberService }
  from '../../../core/services/member.service';

@Component({
  selector: 'app-librarian-dashboard',
  imports: [RouterLink],
  templateUrl: './librarian-dashboard.html',
  styleUrl: './librarian-dashboard.css'
})
export class LibrarianDashboard implements OnInit {

  private authService = inject(AuthService);

  private bookService = inject(BookService);

  private loanService = inject(LoanService);

  private memberService = inject(MemberService);

  user = this.authService.user;

  isLoading = signal(false);

  errorMessage = signal('');

  totalBooks = signal(0);

  totalMembers = signal(0);

  activeLoans = signal(0);

  overdueLoans = signal(0);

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

      books: this.bookService.getBooks({
        page: 1,
        limit: 1
      }),

      members: this.memberService.getMembers({
        page: 1,
        limit: 1
      }),

      active: this.loanService.getAllLoans({
        status: 'active',
        page: 1,
        limit: 1
      }),

      overdue: this.loanService.getAllLoans({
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

          this.totalBooks.set(
            response.books.pagination.totalBooks
          );

          this.totalMembers.set(
            response.members.pagination.totalMembers
          );

          this.activeLoans.set(
            response.active.pagination.totalLoans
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