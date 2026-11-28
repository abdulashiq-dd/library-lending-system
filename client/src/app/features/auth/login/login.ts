
import { Component, inject, signal } from '@angular/core';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { HttpErrorResponse } from '@angular/common/http';

import {
  Router,
  RouterLink,
  ActivatedRoute
} from '@angular/router';

import { finalize } from 'rxjs';

import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  imports:  [
  ReactiveFormsModule,
  RouterLink
],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {

  private fb = inject(FormBuilder);

  private authService = inject(AuthService);

  private router = inject(Router);
  private route = inject(ActivatedRoute);
  title: string = 'Library Book Lending System';

message = signal(
  this.route.snapshot.queryParamMap.get('registered') === 'true'
    ? 'Registration successful. Please log in.'
    : ''
);

  errorMessage = signal('');

  isLoading = signal(false);

  loginForm = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]]
  });

  onLogin(): void {

    if (this.isLoading()) {
      return;
    }

    this.message.set('');
    this.errorMessage.set('');

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    const credentials = this.loginForm.getRawValue();

    this.isLoading.set(true);

    this.authService.login(credentials)
      .pipe(
        finalize(() => {
          this.isLoading.set(false);
        })
      )
      .subscribe({

        next: (response) => {

          this.message.set(response.message);

          this.loginForm.controls.password.reset();

          const role = response.data.user.role;

          if (role === 'member') {

            this.router.navigate(['/member/dashboard']);

          } else if (role === 'librarian') {

            this.router.navigate(['/librarian/dashboard']);

          } else {

            this.authService.logout();

            this.errorMessage.set('Invalid user role');

          }

        },

        error: (error: HttpErrorResponse) => {

          if (error.status === 0) {

            this.errorMessage.set('Unable to connect to the server');

          } else {

            this.errorMessage.set(
              error.error?.message ||
              'Login failed. Please try again.'
            );

          }

        }

      });

  }

}
