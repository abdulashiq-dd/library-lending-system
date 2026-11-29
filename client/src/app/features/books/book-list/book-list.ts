import {
  Component,
  inject,
  signal,
  computed,
  OnInit
} from '@angular/core';

import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize, forkJoin, of } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';

import { BookService } from '../../../core/services/book.service';
import { AuthService } from '../../../core/services/auth.service';
import { LoanService } from '../../../core/services/loan.service';

import type {
  Book,
  BookFilters,
  BookPagination
} from '../../../core/models/book.model';

@Component({
  selector: 'app-book-list',
  imports: [FormsModule, RouterLink],
  templateUrl: './book-list.html',
  styleUrl: './book-list.css'
})
export class BookList implements OnInit {

  // Dependency Injection

  private bookService = inject(BookService);

  private authService = inject(AuthService);

  private loanService = inject(LoanService);

  // User State

  user = this.authService.user;

  // Book State

  books = signal<Book[]>([]);

  isLoading = signal(false);

  errorMessage = signal('');

  // Action State

  actionError = signal('');

  successMessage = signal('');

  deletingId = signal<string | null>(null);

  borrowingId = signal<string | null>(null);

  // Borrowing State

  readonly maxBorrowLimit = 3;

  activeLoanCount = signal(0);

  borrowedBookIds = signal<string[]>([]);

  remainingLimit = computed(() =>
    this.user()?.isActive
      ? Math.max(
          0,
          this.maxBorrowLimit - this.activeLoanCount()
        )
      : 0
  );

  // Filter Properties

  search = '';

  category = '';

  available = '';

  limit = 10;

  // Pagination State

  pagination = signal<BookPagination>({
    totalBooks: 0,
    totalPages: 0,
    currentPage: 1,
    limit: 10
  });

  // Component Initialization

  ngOnInit(): void {
    this.loadBooks(1);
  }

  // Retrieve Books and Active Loans

  loadBooks(
    page: number = this.pagination().currentPage
  ): void {

    if (
      this.isLoading() ||
      this.deletingId() !== null ||
      this.borrowingId() !== null
    ) {
      return;
    }

    this.isLoading.set(true);

    this.errorMessage.set('');

    const filters: BookFilters = {
      search: this.search.trim() || undefined,
      category: this.category.trim() || undefined,
      available:
        this.available === ''
          ? undefined
          : this.available === 'true',
      page,
      limit: this.limit
    };

    const isMember = this.user()?.role === 'member';

    forkJoin({

      books: this.bookService.getBooks(filters),

      loans: isMember
        ? this.loanService.getMyLoans({
            status: 'active',
            page: 1,
            limit: 10
          })
        : of(null)

    })
      .pipe(
        finalize(() => {
          this.isLoading.set(false);
        })
      )
      .subscribe({

        next: (response) => {

          this.books.set(response.books.data);

          this.pagination.set(
            response.books.pagination
          );

          if (response.loans) {

            this.activeLoanCount.set(
              response.loans.pagination.totalLoans
            );

            const borrowedIds = response.loans.data
              .filter(loan => loan.status === 'active')
              .map(loan => loan.bookId?._id)
              .filter((id): id is string => !!id);

            this.borrowedBookIds.set(borrowedIds);

          } else {

            this.activeLoanCount.set(0);

            this.borrowedBookIds.set([]);

          }

        },

        error: (error: HttpErrorResponse) => {

          this.errorMessage.set(
            error.error?.message ||
            'Failed to load books or borrowing information.'
          );

        }

      });

  }

  // Apply Filters

  applyFilters(): void {
    this.loadBooks(1);
  }

  // Reset Filters

  resetFilters(): void {

    this.search = '';

    this.category = '';

    this.available = '';

    this.limit = 10;

    this.loadBooks(1);

  }

  // Previous Page

  previousPage(): void {

    const currentPage = this.pagination().currentPage;

    if (currentPage > 1) {
      this.loadBooks(currentPage - 1);
    }

  }

  // Next Page

  nextPage(): void {

    const currentPage = this.pagination().currentPage;

    const totalPages = this.pagination().totalPages;

    if (currentPage < totalPages) {
      this.loadBooks(currentPage + 1);
    }

  }

  // Check Whether Book Is Already Borrowed

  isBorrowed(bookId: string): boolean {

    return this.borrowedBookIds().includes(bookId);

  }

  // Check Borrowing Eligibility

  canBorrow(book: Book): boolean {

    return (
      this.user()?.role === 'member' &&
      this.user()?.isActive === true &&
      !this.isLoading() &&
      !this.errorMessage() &&
      book.availableCopies > 0 &&
      !this.isBorrowed(book._id) &&
      this.remainingLimit() > 0 &&
      this.borrowingId() === null &&
      this.deletingId() === null
    );

  }

  // Dynamic Borrow Button Text

  getBorrowButtonText(book: Book): string {

    if (this.borrowingId() === book._id) {
      return 'Borrowing...';
    }

    if (this.isBorrowed(book._id)) {
      return 'Borrowed';
    }

    if (!this.user()?.isActive) {
      return 'Inactive';
    }

    if (book.availableCopies <= 0) {
      return 'Unavailable';
    }

    if (this.remainingLimit() <= 0) {
      return 'Limit Reached';
    }

    return 'Borrow';

  }

  // Delete Book - Librarian

  deleteBook(book: Book): void {

    if (
      this.isLoading() ||
      this.deletingId() !== null ||
      this.borrowingId() !== null ||
      this.user()?.role !== 'librarian'
    ) {
      return;
    }

    this.actionError.set('');

    this.successMessage.set('');

    const borrowedCopies =
      book.totalCopies - book.availableCopies;

    if (borrowedCopies > 0) {

      this.actionError.set(
        'Cannot delete a book with borrowed copies.'
      );

      return;

    }

    const confirmed = window.confirm(
      `Are you sure you want to delete "${book.title}"?`
    );

    if (!confirmed) {
      return;
    }

    this.deletingId.set(book._id);

    this.bookService.deleteBook(book._id)
      .pipe(
        finalize(() => {
          this.deletingId.set(null);
        })
      )
      .subscribe({

        next: () => {

          this.successMessage.set(
            'Book deleted successfully.'
          );

          this.deletingId.set(null);

          this.loadBooks(1);

        },

        error: (error: HttpErrorResponse) => {

          this.actionError.set(
            error.error?.message ||
            'Failed to delete book.'
          );

        }

      });

  }

  // Borrow Book - Member

  borrowBook(book: Book): void {

    if (!this.canBorrow(book)) {
      return;
    }

    this.actionError.set('');

    this.successMessage.set('');

    const confirmed = window.confirm(
      `Do you want to borrow "${book.title}"?`
    );

    if (!confirmed) {
      return;
    }

    this.borrowingId.set(book._id);

    this.loanService.borrowBook(book._id)
      .pipe(
        finalize(() => {
          this.borrowingId.set(null);
        })
      )
      .subscribe({

        next: () => {

          this.successMessage.set(
            'Book borrowed successfully.'
          );

          this.borrowingId.set(null);

          this.loadBooks(1);

        },

        error: (error: HttpErrorResponse) => {

          this.actionError.set(
            error.error?.message ||
            'Failed to borrow book.'
          );

        }

      });

  }

}