import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { User } from '../models/app.models';

@Injectable({ providedIn: 'root' })
export class AdminService {
  constructor(private http: HttpClient) {}

  getUsers(delay: number): Observable<User[]> {
    return this.http.get<User[]>(`${environment.apiBaseUrl}/admin/users?delay=${delay}`);
  }

  createUser(payload: Omit<User, 'id'> & { password: string }, delay: number): Observable<User> {
    return this.http.post<User>(`${environment.apiBaseUrl}/admin/users?delay=${delay}`, payload);
  }

  deleteUser(userId: string, delay: number): Observable<void> {
    return this.http.delete<void>(`${environment.apiBaseUrl}/admin/users/${userId}?delay=${delay}`);
  }
}
