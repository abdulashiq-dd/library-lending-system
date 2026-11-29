import { Injectable, inject } from '@angular/core';

import { HttpClient, HttpParams } from '@angular/common/http';

import type { Observable } from 'rxjs';

import { API_BASE_URL } from '../constants/api.constants';

import type {
  BookListResponse,
  BookFilters,
  CreateBookRequest,
  UpdateBookRequest,
  BookResponse,
} from '../models/book.model';

@Injectable({
  providedIn: 'root',
})
export class BookService {
  private http = inject(HttpClient);

  getBooks(filters: BookFilters = {}): Observable<BookListResponse> {
    let params = new HttpParams();

    if (filters.search) {
      params = params.set('search', filters.search);
    }

    if (filters.category) {
      params = params.set('category', filters.category);
    }

    if (filters.available !== undefined) {
      params = params.set('available', String(filters.available));
    }

    params = params.set('page', filters.page ?? 1);

    params = params.set('limit', filters.limit ?? 10);

    return this.http.get<BookListResponse>(`${API_BASE_URL}/books`, { params });
  }

  createBook(book: CreateBookRequest): Observable<unknown> {
    return this.http.post(`${API_BASE_URL}/books`, book);
  }

  getBookById(id: string): Observable<BookResponse> {
    return this.http.get<BookResponse>(`${API_BASE_URL}/books/${id}`);
  }

  updateBook(id: string, book: UpdateBookRequest): Observable<BookResponse> {
    return this.http.patch<BookResponse>(`${API_BASE_URL}/books/${id}`, book);
  }

  deleteBook(id: string): Observable<unknown> {
    return this.http.delete(`${API_BASE_URL}/books/${id}`);
  }
}
