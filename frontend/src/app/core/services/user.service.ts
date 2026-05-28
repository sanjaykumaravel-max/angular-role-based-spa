import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { RecordItem, User } from '../models/app.models';

@Injectable({ providedIn: 'root' })
export class UserService {
  constructor(private http: HttpClient) {}

  getProfile(userId: string, delay: number): Observable<User> {
    return this.http.get<User>(`${environment.apiBaseUrl}/users/me?userId=${userId}&delay=${delay}`);
  }

  getRecords(userId: string, role: string, delay: number): Observable<RecordItem[]> {
    return this.http.get<RecordItem[]>(`${environment.apiBaseUrl}/records?userId=${userId}&role=${role}&delay=${delay}`);
  }
}
