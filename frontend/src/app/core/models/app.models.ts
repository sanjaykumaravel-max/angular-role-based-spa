export type Role = 'GENERAL_USER' | 'ADMIN';

export interface User {
  id: string;
  userId: string;
  name: string;
  role: Role;
  email: string;
  department: string;
}

export interface LoginRequest {
  userId: string;
  password: string;
  role: Role;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface RecordItem {
  id: string;
  ownerUserId: string;
  title: string;
  classification: 'USER' | 'ADMIN';
  status: string;
  updatedAt: string;
}
