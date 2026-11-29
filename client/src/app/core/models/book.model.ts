export interface Book {
  _id: string;
  title: string;
  author: string;
  isbn: string;
  category: string;
  totalCopies: number;
  availableCopies: number;
  isDeleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BookPagination {
  totalBooks: number;
  totalPages: number;
  currentPage: number;
  limit: number;
}

export interface BookListResponse {
  success: boolean;
  message: string;
  count: number;
  pagination: BookPagination;
  data: Book[];
}

export interface BookFilters {
  search?: string;
  category?: string;
  available?: boolean;
  page?: number;
  limit?: number;
}

export interface CreateBookRequest {
  title: string;
  author: string;
  isbn: string;
  category: string;
  totalCopies: number;
}

export interface BookResponse {
  success: boolean;
  message: string;
  data: Book;
}

export type UpdateBookRequest = Partial<CreateBookRequest>;