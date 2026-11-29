export interface Member {
  _id: string;
  name: string;
  email: string;
  role: 'member';
  isActive: boolean;
  activeLoanCount: number;
  createdAt: string;
}

export interface MemberPagination {
  totalMembers: number;
  totalPages: number;
  currentPage: number;
  limit: number;
}

export interface MemberListResponse {
  success: boolean;
  message: string;
  count: number;
  pagination: MemberPagination;
  data: Member[];
}

export interface MemberFilters {
  search?: string;
  status?: 'active' | 'inactive';
  page?: number;
  limit?: number;
}

export interface UpdateMemberStatusRequest {
  isActive: boolean;
}

export interface PromoteMemberRequest {
  email: string;
}