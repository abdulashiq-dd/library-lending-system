import { Injectable, inject } from '@angular/core';

import {
  HttpClient,
  HttpParams
} from '@angular/common/http';

import type { Observable } from 'rxjs';

import { API_BASE_URL } from '../constants/api.constants';

import type {
  BorrowBookRequest,
  LoanListResponse,
  LoanFilters,LibrarianLoanListResponse
} from '../models/loan.model';

@Injectable({
  providedIn: 'root'
})
export class LoanService {

  private http = inject(HttpClient);

  // Borrow Book

  borrowBook(bookId: string): Observable<unknown> {

    const request: BorrowBookRequest = {
      bookId
    };

    return this.http.post(
      `${API_BASE_URL}/loans/borrow`,
      request
    );

  }

  // Retrieve Member's Loans

  getMyLoans(
    filters: LoanFilters = {}
  ): Observable<LoanListResponse> {

    let params = new HttpParams();

    if (filters.status) {
      params = params.set('status', filters.status);
    }

    params = params.set('page', filters.page ?? 1);

    params = params.set('limit', filters.limit ?? 10);

    return this.http.get<LoanListResponse>(
      `${API_BASE_URL}/loans/my-loans`,
      { params }
    );

  }

  // Return Book

  returnBook(loanId: string): Observable<unknown> {

    return this.http.patch(
      `${API_BASE_URL}/loans/${loanId}/return`,
      {}
    );

  }

  getAllLoans(
  filters: LoanFilters = {}
): Observable<LibrarianLoanListResponse> {

  let params = new HttpParams();

  if (filters.status) {
    params = params.set('status', filters.status);
  }

  params = params.set('page', filters.page ?? 1);

  params = params.set('limit', filters.limit ?? 10);

  return this.http.get<LibrarianLoanListResponse>(
    `${API_BASE_URL}/loans`,
    { params }
  );

}

}