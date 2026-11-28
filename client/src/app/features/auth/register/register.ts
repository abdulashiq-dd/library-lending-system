
import { Component, inject, signal } from '@angular/core';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import {
  Router,
  RouterLink
} from '@angular/router';

import { HttpErrorResponse } from '@angular/common/http';

import { finalize } from 'rxjs';

import { AuthService } from '../../../core/services/auth.service';

import { passwordMatchValidator }
  from '../../../shared/validators/password-match.validator';

@Component({
  selector: 'app-register',
  imports: [
    ReactiveFormsModule,
    RouterLink
  ],
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class Register {

  private fb = inject(FormBuilder);

  private authService = inject(AuthService);

  private router = inject(Router);

  title = 'Library Book Lending System';

  errorMessage = signal('');

  isLoading = signal(false);

  registerForm = this.fb.nonNullable.group({

    name: [
      '',
      [
        Validators.required,
        Validators.pattern(/\S/)
      ]
    ],

    email: [
      '',
      [
        Validators.required,
        Validators.email
      ]
    ],

    password: [
      '',
      [
        Validators.required,
        Validators.minLength(8)
      ]
    ],

    confirmPassword: [
      '',
      [Validators.required]
    ]

  }, {
    validators: passwordMatchValidator
  });

  onRegister(): void {

    if (this.isLoading()) {
      return;
    }

    this.errorMessage.set('');

    if (this.registerForm.invalid) {

      this.registerForm.markAllAsTouched();

      return;

    }

    const { name, email, password } =
      this.registerForm.getRawValue();

    const credentials = {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password
    };

    this.isLoading.set(true);

    this.authService.register(credentials)
      .pipe(

        finalize(() => {
          this.isLoading.set(false);
        })

      )
      .subscribe({

        next: () => {

          this.registerForm.reset();

          this.router.navigate(['/login'], {
            queryParams: {
              registered: 'true'
            }
          });

        },

        error: (error: HttpErrorResponse) => {

          if (error.status === 409) {

            this.errorMessage.set(
              'Email already registered'
            );

          } else if (error.status === 0) {

            this.errorMessage.set(
              'Unable to connect to the server'
            );

          } else {

            this.errorMessage.set(
              error.error?.message ||
              'Registration failed. Please try again.'
            );

          }

        }

      });

  }

}
