export type Role = 'GENERAL_USER' | 'ADMIN';

export interface User {
  id: string;
  name: string;
  userId: string;
  password: string;
  role: Role;
  email: string;
  department: string;
}

export interface SafeUser {
  id: string;
  name: string;
  userId: string;
  role: Role;
  email: string;
  department: string;
}

export interface RecordItem {
  id: string;
  ownerUserId: string;
  title: string;
  classification: 'USER' | 'ADMIN';
  status: string;
  updatedAt: string;
}

export interface DbSchema {
  users: User[];
  records: RecordItem[];
}

export interface CreateUserPayload {
  name: string;
  userId: string;
  password: string;
  role: Role;
  email: string;
  department: string;
}
