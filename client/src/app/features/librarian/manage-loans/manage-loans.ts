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
  LibrarianLoan,
  LoanFilters,
  LoanPagination
} from '../../../core/models/loan.model';

@Component({
  selector: 'app-manage-loans',
  imports: [DatePipe, FormsModule],
  templateUrl: './manage-loans.html',
  styleUrl: './manage-loans.css'
})
export class ManageLoans implements OnInit {

  private loanService = inject(LoanService);

  loans = signal<LibrarianLoan[]>([]);

  isLoading = signal(false);

  errorMessage = signal('');

  status: '' | 'active' | 'returned' | 'overdue' = '';

  limit = 10;

  pagination = signal<LoanPagination>({
    totalLoans: 0,
    totalPages: 0,
    currentPage: 1,
    limit: 10
  });

  ngOnInit(): void {
    this.loadLoans(1);
  }

  // Retrieve all loans

  loadLoans(
    page: number = this.pagination().currentPage
  ): void {

    if (this.isLoading()) {
      return;
    }

    this.isLoading.set(true);

    this.errorMessage.set('');

    const filters: LoanFilters = {
      status: this.status || undefined,
      page,
      limit: this.limit
    };

    this.loanService.getAllLoans(filters)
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
            'Failed to retrieve loans.'
          );

        }

      });

  }

  // Apply filters

  applyFilters(): void {
    this.loadLoans(1);
  }

  // Reset filters

  resetFilters(): void {

    this.status = '';

    this.limit = 10;

    this.loadLoans(1);

  }

  // Previous page

  previousPage(): void {

    const page = this.pagination().currentPage;

    if (page > 1) {
      this.loadLoans(page - 1);
    }

  }

  // Next page

  nextPage(): void {

    const page = this.pagination().currentPage;

    if (page < this.pagination().totalPages) {
      this.loadLoans(page + 1);
    }

  }

}