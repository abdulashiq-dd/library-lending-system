import {
  Component,
  inject,
  signal,
  OnInit
} from '@angular/core';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import {
  Router,
  RouterLink,
  ActivatedRoute
} from '@angular/router';

import { HttpErrorResponse } from '@angular/common/http';

import { finalize } from 'rxjs';

import { BookService } from '../../../core/services/book.service';

@Component({
  selector: 'app-book-create',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './book-create.html',
  styleUrl: './book-create.css'
})
export class BookCreate implements OnInit {

  private fb = inject(FormBuilder);

  private bookService = inject(BookService);

  private router = inject(Router);

  private route = inject(ActivatedRoute);

  bookId = this.route.snapshot.paramMap.get('id');

  isEditMode = this.bookId !== null;

  isLoading = signal(false);

  isLoadingBook = signal(false);

  bookLoaded = signal(!this.isEditMode);

  errorMessage = signal('');

  borrowedCopies = signal(0);

  bookForm = this.fb.nonNullable.group({

    title: [
      '',
      [Validators.required, Validators.pattern(/\S/)]
    ],

    author: [
      '',
      [Validators.required, Validators.pattern(/\S/)]
    ],

    isbn: [
      '',
      [
        Validators.required,
        Validators.pattern(/^(?:\d{13}|\d{9}[\dXx])$/)
      ]
    ],

    category: [
      '',
      [Validators.required, Validators.pattern(/\S/)]
    ],

    totalCopies: [
      1,
      [
        Validators.required,
        Validators.min(0),
        Validators.pattern(/^\d+$/)
      ]
    ]

  });

  ngOnInit(): void {

    if (this.bookId) {
      this.loadBook(this.bookId);
    }

  }

  loadBook(id: string): void {

    this.isLoadingBook.set(true);

    this.errorMessage.set('');

    this.bookService.getBookById(id)
      .pipe(
        finalize(() => {
          this.isLoadingBook.set(false);
        })
      )
      .subscribe({

        next: (response) => {

          const book = response.data;

          this.borrowedCopies.set(
            book.totalCopies - book.availableCopies
          );

          this.bookForm.patchValue({

            title: book.title,

            author: book.author,

            isbn: book.isbn,

            category: book.category,

            totalCopies: book.totalCopies

          });

          this.bookLoaded.set(true);

        },

        error: (error: HttpErrorResponse) => {

          this.errorMessage.set(
            error.error?.message ||
            'Failed to retrieve book details'
          );

        }

      });

  }

  onSubmit(): void {

    if (this.isLoading() || !this.bookLoaded()) {
      return;
    }

    this.errorMessage.set('');

    if (this.bookForm.invalid) {

      this.bookForm.markAllAsTouched();

      return;

    }

    const formValue = this.bookForm.getRawValue();

    const book = {

      title: formValue.title.trim(),

      author: formValue.author.trim(),

      isbn: formValue.isbn.trim(),

      category: formValue.category.trim(),

      totalCopies: formValue.totalCopies

    };

    if (
      this.isEditMode &&
      book.totalCopies < this.borrowedCopies()
    ) {

      this.errorMessage.set(
        'Total copies cannot be less than the borrowed copies.'
      );

      return;

    }

    this.isLoading.set(true);

    const request$ = this.bookId

      ? this.bookService.updateBook(this.bookId, book)

      : this.bookService.createBook(book);

    request$
      .pipe(
        finalize(() => {
          this.isLoading.set(false);
        })
      )
      .subscribe({

        next: () => {

          this.router.navigate(['/librarian/books']);

        },

        error: (error: HttpErrorResponse) => {

          this.errorMessage.set(
            error.error?.message ||
            'Failed to save book'
          );

        }

      });

  }

}