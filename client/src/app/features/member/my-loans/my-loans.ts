import {
  Component,
  inject,
  signal,
  OnInit
} from '@angular/core';

import { DatePipe } from '@angular/common';

import { FormsModule } from '@angular/forms';

import { HttpErrorResponse } from '@angular/common/http';

import { finalize } from 'rxjs';

import { LoanService }
  from '../../../core/services/loan.service';

import type {
  Loan,
  LoanFilters,
  LoanPagination
} from '../../../core/models/loan.model';

@Component({
  selector: 'app-my-loans',
  imports: [DatePipe, FormsModule],
  templateUrl: './my-loans.html',
  styleUrl: './my-loans.css'
})
export class MyLoans implements OnInit {

  private loanService = inject(LoanService);

  loans = signal<Loan[]>([]);

  isLoading = signal(false);

  returningId = signal<string | null>(null);

  errorMessage = signal('');

  actionError = signal('');

  successMessage = signal('');

  status: '' | 'active' | 'returned' | 'overdue' = '';

  pagination = signal<LoanPagination>({
    totalLoans: 0,
    totalPages: 0,
    currentPage: 1,
    limit: 10
  });

  ngOnInit(): void {
    this.loadLoans(1);
  }

  // Retrieve Loans

  loadLoans(
    page: number = this.pagination().currentPage
  ): void {

    if (
      this.isLoading() ||
      this.returningId() !== null
    ) {
      return;
    }

    this.isLoading.set(true);

    this.errorMessage.set('');

    const filters: LoanFilters = {
      status: this.status || undefined,
      page,
      limit: 10
    };

    this.loanService.getMyLoans(filters)
      .pipe(
        finalize(() => {
          this.isLoading.set(false);
        })
      )
      .subscribe({

        next: (response) => {

          this.loans.set(response.data);

          this.pagination.set(response.pagination);

        },

        error: (error: HttpErrorResponse) => {

          this.errorMessage.set(
            error.error?.message ||
            'Failed to load loans.'
          );

        }

      });

  }

  // Apply Filter

  applyFilter(): void {
    this.loadLoans(1);
  }

  // Previous Page

  previousPage(): void {

    const page = this.pagination().currentPage;

    if (page > 1) {
      this.loadLoans(page - 1);
    }

  }

  // Next Page

  nextPage(): void {

    const page = this.pagination().currentPage;

    if (page < this.pagination().totalPages) {
      this.loadLoans(page + 1);
    }

  }

  // Return Book

  returnBook(loan: Loan): void {

    if (
      this.isLoading() ||
      this.returningId() !== null ||
      loan.status !== 'active'
    ) {
      return;
    }

    this.actionError.set('');

    this.successMessage.set('');

    const confirmed = window.confirm(
      `Do you want to return "${loan.bookId?.title || 'this book'}"?`
    );

    if (!confirmed) {
      return;
    }

    this.returningId.set(loan._id);

    this.loanService.returnBook(loan._id)
      .pipe(
        finalize(() => {
          this.returningId.set(null);
        })
      )
      .subscribe({

        next: () => {

          this.successMessage.set(
            'Book returned successfully.'
          );

          this.returningId.set(null);

          this.loadLoans(1);

        },

        error: (error: HttpErrorResponse) => {

          this.actionError.set(
            error.error?.message ||
            'Failed to return book.'
          );

        }

      });

  }

}