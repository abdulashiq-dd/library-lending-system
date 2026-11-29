import { Injectable, inject } from '@angular/core';

import {
  HttpClient,
  HttpParams
} from '@angular/common/http';

import type { Observable } from 'rxjs';

import { API_BASE_URL } from '../constants/api.constants';

import type {
  MemberListResponse,
  MemberFilters,
  UpdateMemberStatusRequest,
  PromoteMemberRequest
} from '../models/member.model';

@Injectable({
  providedIn: 'root'
})
export class MemberService {

  private http = inject(HttpClient);

  // Retrieve all members

  getMembers(
    filters: MemberFilters = {}
  ): Observable<MemberListResponse> {

    let params = new HttpParams();

    if (filters.search) {
      params = params.set('search', filters.search);
    }

    if (filters.status) {
      params = params.set('status', filters.status);
    }

    params = params.set('page', filters.page ?? 1);

    params = params.set('limit', filters.limit ?? 10);

    return this.http.get<MemberListResponse>(
      `${API_BASE_URL}/members`,
      { params }
    );

  }

  // Activate or deactivate member

  updateMemberStatus(
    memberId: string,
    isActive: boolean
  ): Observable<unknown> {

    const request: UpdateMemberStatusRequest = {
      isActive
    };

    return this.http.patch(
      `${API_BASE_URL}/members/${memberId}/status`,
      request
    );

  }

  // Promote member to librarian

  promoteMember(email: string): Observable<unknown> {

    const request: PromoteMemberRequest = {
      email
    };

    return this.http.patch(
      `${API_BASE_URL}/librarians/promote`,
      request
    );

  }

}