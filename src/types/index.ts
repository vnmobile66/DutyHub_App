export type UserRole = 'HR' | 'USER';
export type UserStatus = 'ACTIVE' | 'LOCKED' | 'INACTIVE';

export interface User {
  id: string;
  _id?: string;
  employeeCode: string;
  fullName: string;
  email: string;
  phoneNumber?: string;
  phone?: string;
  role: UserRole;
  status: UserStatus;
  department?: string;
  position?: string;
  avatarUrl?: string;
  address?: string;
  createdAt?: string;
  updatedAt?: string;
}

export function normalizeUser(raw: any): User {
  if (!raw) {
    return {
      id: '',
      employeeCode: '',
      fullName: 'Chưa xác định',
      email: '',
      phoneNumber: '',
      role: 'USER',
      status: 'ACTIVE',
    };
  }
  const id = raw.id || raw._id || '';
  const fullName = raw.fullName || raw.name || raw.employeeCode || 'Cán bộ';
  const email = raw.email || '';
  const phoneNumber = raw.phoneNumber || raw.phone || '';
  const role = (raw.role === 'HR' ? 'HR' : 'USER') as UserRole;
  const status = (raw.status === 'LOCKED' ? 'LOCKED' : raw.status === 'INACTIVE' ? 'INACTIVE' : 'ACTIVE') as UserStatus;

  return {
    id,
    _id: raw._id || id,
    employeeCode: raw.employeeCode || '',
    fullName,
    email,
    phoneNumber,
    phone: phoneNumber,
    role,
    status,
    department: raw.department || 'Đơn vị công tác',
    position: raw.position || (role === 'HR' ? 'Quản trị viên' : 'Cán bộ'),
    avatarUrl: raw.avatarUrl,
    address: raw.address || '',
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
  };
}

export type DutyStatus = 'UNASSIGNED' | 'UNDERSTAFFED' | 'SUFFICIENT' | 'OVERSTAFFED';

export interface DutySchedule {
  id: string;
  _id?: string;
  date: string; // YYYY-MM-DD
  dutyDate?: string;
  requiredPersonnel: number;
  requiredCount?: number;
  assignedUsers: User[];
  personnelIds?: User[];
  actualCount?: number;
  notes?: string;
  createdByName?: string;
  updatedByName?: string;
  createdAt?: string;
  updatedAt?: string;
}

export function normalizeSchedule(raw: any): DutySchedule {
  const id = raw._id || raw.id || '';
  const date = raw.dutyDate || raw.date || '';
  const requiredPersonnel = Number(raw.requiredCount ?? raw.requiredPersonnel ?? 0);

  let rawUsers = raw.personnelIds || raw.assignedUsers || [];
  if (!Array.isArray(rawUsers)) {
    rawUsers = [];
  }
  const assignedUsers = rawUsers.map((u: any) =>
    typeof u === 'string' ? { id: u, _id: u, employeeCode: '', fullName: 'Nhân sự', email: '', role: 'USER' as UserRole, status: 'ACTIVE' as UserStatus } : normalizeUser(u)
  );

  return {
    id,
    _id: raw._id || id,
    date,
    dutyDate: date,
    requiredPersonnel,
    requiredCount: requiredPersonnel,
    assignedUsers,
    personnelIds: assignedUsers,
    actualCount: assignedUsers.length,
    notes: raw.notes || '',
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
  };
}

export interface AuthResponse {
  user: User;
  token: string;
  refreshToken?: string;
}

export interface LoginPayload {
  username: string; // email or employeeCode
  password: string;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
  confirmPassword?: string;
}

export interface CreateUserPayload {
  employeeCode: string;
  fullName: string;
  email: string;
  phoneNumber?: string;
  phone?: string;
  role: UserRole;
  department?: string;
  position?: string;
  address?: string;
  initialPassword?: string;
  password?: string;
}

export interface UpdateUserPayload {
  fullName?: string;
  email?: string;
  phoneNumber?: string;
  phone?: string;
  role?: UserRole;
  department?: string;
  position?: string;
  address?: string;
  status?: UserStatus;
}

export interface CreateDutySchedulePayload {
  date: string; // YYYY-MM-DD
  requiredPersonnel: number;
  assignedUserIds: string[];
  notes?: string;
}

export interface UpdateDutySchedulePayload {
  requiredPersonnel?: number;
  assignedUserIds?: string[];
  notes?: string;
}

export interface DutyReportSummary {
  startDate: string;
  endDate: string;
  totalDays: number;
  totalDutiesAssigned: number;
  sufficientDays: number;
  understaffedDays: number;
  overstaffedDays: number;
  unassignedDays: number;
  personnelStats: {
    user: User;
    dutyCount: number;
  }[];
  schedules: DutySchedule[];
}
