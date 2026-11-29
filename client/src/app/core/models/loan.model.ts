export interface BorrowBookRequest {
  bookId: string;
}

export interface LoanBook {
  _id: string;
  title: string;
  author: string;
  isbn: string;
  category: string;
}

export interface Loan {
  _id: string;
  memberId: string;
  bookId: LoanBook | null;
  borrowDate: string;
  dueDate: string;
  returnDate: string | null;
  status: 'active' | 'returned';
  isOverdue: boolean;
}

export interface LoanPagination {
  totalLoans: number;
  totalPages: number;
  currentPage: number;
  limit: number;
}

export interface LoanListResponse {
  success: boolean;
  message: string;
  count: number;
  pagination: LoanPagination;
  data: Loan[];
}

export interface LoanFilters {
  status?: 'active' | 'returned' | 'overdue';
  page?: number;
  limit?: number;
}

export interface LoanMember {
  _id: string;
  name: string;
  email: string;
  isActive: boolean;
}

export interface LibrarianLoan extends Omit<Loan, 'memberId'> {
  memberId: LoanMember | null;
}

export interface LibrarianLoanListResponse
  extends Omit<LoanListResponse, 'data'> {
  data: LibrarianLoan[];
}