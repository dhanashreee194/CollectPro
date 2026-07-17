export type MemberType = "MEMBER" | "GUEST";
export type MemberStatus = "ACTIVE" | "INACTIVE";
export type PaymentMode = "CASH" | "UPI" | "CARD" | "CHEQUE";

export type BusinessCategory = {
  id: string;
  name: string;
  description: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type Member = {
  id: string;
  name: string;
  mobile: string;
  memberType: MemberType;
  joiningDate: string;
  address: string | null;
  notes: string | null;
  status: MemberStatus;
  deletedAt?: string | null;
  categoryId: string;
  category: BusinessCategory;
  lastPaymentDate?: string | null;
  lastPaymentAmount?: number | null;
  createdAt: string;
  updatedAt: string;
};

export type MemberDetail = Member & {
  payments: Payment[];
  totalPaid?: number;
  outstandingAmount?: number;
  lastPaymentDate?: string | null;
  lastPaymentAmount?: number | null;
};

export type Payment = {
  id: string;
  amount: number;
  paymentDate: string;
  paymentMode: PaymentMode;
  referenceNumber: string | null;
  notes: string | null;
  receiptNumber?: string | null;
  memberId: string;
  member?: {
    id: string;
    name: string;
    mobile: string;
    memberType?: MemberType;
    category?: BusinessCategory;
  };
  createdAt: string;
  updatedAt: string;
};

export type PaginationMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type PaginatedResponse<T> = {
  success: boolean;
  data: T[];
  pagination: PaginationMeta;
};

export type ApiResponse<T> = {
  success: boolean;
  data: T;
};

export type MessageResponse = {
  success: boolean;
  message: string;
  softDeleted?: boolean;
};

export type DashboardSummary = {
  totalMembers: number;
  totalGuests: number;
  todayCollection: number;
  monthlyCollection: number;
  outstandingMembers: number;
  outstandingAmount: number;
  activeMembers: number;
  todayPaymentCount?: number;
  monthlyPaymentCount?: number;
};

export type CollectionReport = {
  period: string;
  from?: string;
  to?: string;
  totalAmount: number;
  totalCount: number;
  byPaymentMode: {
    paymentMode: PaymentMode;
    amount: number;
    count: number;
  }[];
  payments: {
    id: string;
    amount: number;
    paymentDate: string;
    paymentMode: PaymentMode;
    referenceNumber?: string | null;
    member: {
      id: string;
      name: string;
      mobile: string;
      memberType: MemberType;
      category?: { id: string; name: string };
    };
  }[];
};

export type MemberWiseReportRow = {
  id: string;
  name: string;
  mobile: string;
  status: MemberStatus;
  category: { id: string; name: string };
  paymentCount: number;
  totalPaid: number;
  lastPaymentDate: string | null;
};

export type GuestReportRow = {
  id: string;
  name: string;
  mobile: string;
  status: MemberStatus;
  category: { id: string; name: string };
  joiningDate: string;
  paymentCount: number;
  totalPaid: number;
  payments: {
    amount: number;
    paymentDate: string;
    paymentMode: PaymentMode;
  }[];
};

export type CategoryWiseReportRow = {
  id: string;
  name: string;
  isActive: boolean;
  memberCount: number;
  paymentCount: number;
  totalCollection: number;
};

export type OutstandingReportRow = {
  id: string;
  name: string;
  mobile: string;
  memberType: MemberType;
  category: { id: string; name: string };
  totalPaymentsEver: number;
  outstandingAmount?: number;
  lastPayment: {
    amount: number;
    paymentDate: string;
  } | null;
};

export type MemberListParams = {
  search?: string;
  memberType?: MemberType | "";
  categoryId?: string;
  status?: MemberStatus | "";
  page?: number;
  limit?: number;
  sort?: string;
  includeDeleted?: boolean;
};

export type PaymentListParams = {
  search?: string;
  memberId?: string;
  paymentMode?: PaymentMode | "";
  from?: string;
  to?: string;
  page?: number;
  limit?: number;
};

export type CreateMemberInput = {
  name: string;
  mobile: string;
  memberType: MemberType;
  joiningDate?: string;
  address?: string;
  notes?: string;
  status?: MemberStatus;
  categoryId: string;
};

export type UpdateMemberInput = Partial<CreateMemberInput>;

export type CreatePaymentInput = {
  memberId: string;
  amount: number;
  paymentDate?: string;
  paymentMode: PaymentMode;
  referenceNumber?: string;
  notes?: string;
};

export type UpdatePaymentInput = Partial<CreatePaymentInput>;

export type CreateCategoryInput = {
  name: string;
  description?: string;
  isActive?: boolean;
};

export type UpdateCategoryInput = Partial<CreateCategoryInput>;
