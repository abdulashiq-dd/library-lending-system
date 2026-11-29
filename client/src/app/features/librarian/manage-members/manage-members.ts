import {
  Component,
  inject,
  signal,
  OnInit
} from '@angular/core';

import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize } from 'rxjs';

import { MemberService }
  from '../../../core/services/member.service';

import type {
  Member,
  MemberFilters,
  MemberPagination
} from '../../../core/models/member.model';

@Component({
  selector: 'app-manage-members',
  imports: [FormsModule, DatePipe],
  templateUrl: './manage-members.html',
  styleUrl: './manage-members.css'
})
export class ManageMembers implements OnInit {

  private memberService = inject(MemberService);

  // Member state

  members = signal<Member[]>([]);

  isLoading = signal(false);

  processingId = signal<string | null>(null);

  errorMessage = signal('');

  actionError = signal('');

  successMessage = signal('');

  // Filters

  search = '';

  status: '' | 'active' | 'inactive' = '';

  limit = 10;

  // Pagination

  pagination = signal<MemberPagination>({
    totalMembers: 0,
    totalPages: 0,
    currentPage: 1,
    limit: 10
  });

  ngOnInit(): void {
    this.loadMembers(1);
  }

  // Retrieve Members

  loadMembers(
    page: number = this.pagination().currentPage
  ): void {

    if (
      this.isLoading() ||
      this.processingId() !== null
    ) {
      return;
    }

    this.isLoading.set(true);

    this.errorMessage.set('');

    const filters: MemberFilters = {
      search: this.search.trim() || undefined,
      status: this.status || undefined,
      page,
      limit: this.limit
    };

    this.memberService.getMembers(filters)
      .pipe(
        finalize(() => {
          this.isLoading.set(false);
        })
      )
      .subscribe({

        next: (response) => {

          this.members.set(response.data);

          this.pagination.set(response.pagination);

        },

        error: (error: HttpErrorResponse) => {

          this.errorMessage.set(
            error.error?.message ||
            'Failed to retrieve members.'
          );

        }

      });

  }

  // Search and Filters

  applyFilters(): void {
    this.loadMembers(1);
  }

  resetFilters(): void {

    this.search = '';

    this.status = '';

    this.limit = 10;

    this.loadMembers(1);

  }

  // Pagination

  previousPage(): void {

    const page = this.pagination().currentPage;

    if (page > 1) {
      this.loadMembers(page - 1);
    }

  }

  nextPage(): void {

    const page = this.pagination().currentPage;

    if (page < this.pagination().totalPages) {
      this.loadMembers(page + 1);
    }

  }

  // Activate or Deactivate Member

  toggleMemberStatus(member: Member): void {

    if (
      this.isLoading() ||
      this.processingId() !== null
    ) {
      return;
    }

    this.actionError.set('');

    this.successMessage.set('');

    const newStatus = !member.isActive;

    const action = newStatus
      ? 'activate'
      : 'deactivate';

    const confirmed = window.confirm(
      `Are you sure you want to ${action} "${member.name}"?`
    );

    if (!confirmed) {
      return;
    }

    this.processingId.set(member._id);

    this.memberService.updateMemberStatus(
      member._id,
      newStatus
    )
      .pipe(
        finalize(() => {
          this.processingId.set(null);
        })
      )
      .subscribe({

        next: () => {

          this.successMessage.set(
            newStatus
              ? 'Member activated successfully.'
              : 'Member deactivated successfully.'
          );

          this.processingId.set(null);

          this.loadMembers(1);

        },

        error: (error: HttpErrorResponse) => {

          this.actionError.set(
            error.error?.message ||
            'Failed to update member status.'
          );

        }

      });

  }

  // Promote Member

  promoteMember(member: Member): void {

    if (
      this.isLoading() ||
      this.processingId() !== null
    ) {
      return;
    }

    this.actionError.set('');

    this.successMessage.set('');

    if (!member.isActive) {

      this.actionError.set(
        'Inactive members cannot be promoted.'
      );

      return;

    }

    if (member.activeLoanCount !== 0) {

      this.actionError.set(
        'Members with active loans cannot be promoted.'
      );

      return;

    }

    const confirmed = window.confirm(
      `Promote "${member.name}" to Librarian? ` +
      'This will grant librarian permissions.'
    );

    if (!confirmed) {
      return;
    }

    this.processingId.set(member._id);

    this.memberService.promoteMember(member.email)
      .pipe(
        finalize(() => {
          this.processingId.set(null);
        })
      )
      .subscribe({

        next: () => {

          this.successMessage.set(
            'Member promoted to Librarian successfully.'
          );

          this.processingId.set(null);

          this.loadMembers(1);

        },

        error: (error: HttpErrorResponse) => {

          this.actionError.set(
            error.error?.message ||
            'Failed to promote member.'
          );

        }

      });

  }

}