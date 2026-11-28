
import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';

import { map, tap } from 'rxjs';
import type { Observable } from 'rxjs';

import { API_BASE_URL } from '../constants/api.constants';

import type {
  LoginRequest,
  LoginResponse,
  MeResponse,
  User,
  RegisterRequest,
  RegisterResponse
} from '../models/auth.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private http = inject(HttpClient);

  private currentUser = signal<User | null>(null);

  user = this.currentUser.asReadonly();

  register(
    credentials: RegisterRequest
  ): Observable<RegisterResponse> {

    return this.http.post<RegisterResponse>(
      `${API_BASE_URL}/auth/register`,
      credentials
    );

  }

  login(credentials: LoginRequest): Observable<LoginResponse> {

    return this.http.post<LoginResponse>(
      `${API_BASE_URL}/auth/login`,
      credentials
    ).pipe(
      tap((response) => {

        if (response.success) {

          sessionStorage.setItem(
            'token',
            response.data.token
          );

          this.currentUser.set(response.data.user);

        }

      })
    );

  }

  getCurrentUser(): Observable<User> {

    return this.http.get<MeResponse>(
      `${API_BASE_URL}/auth/me`
    ).pipe(

      map((response) => response.data),

      tap((user) => {
        this.currentUser.set(user);
      })

    );

  }

  getToken(): string | null {
    return sessionStorage.getItem('token');
  }

  logout(): void {

    sessionStorage.removeItem('token');

    this.currentUser.set(null);

  }

}
