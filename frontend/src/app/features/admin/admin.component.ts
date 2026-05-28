import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { User } from '../../core/models/app.models';
import { AdminService } from '../../core/services/admin.service';

@Component({
  selector: 'app-admin',
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.scss']
})
export class AdminComponent implements OnInit {
  users: User[] = [];
  loading = true;
  message = '';

  readonly form = this.fb.group({
    userId: ['', Validators.required],
    name: ['', Validators.required],
    password: ['Pass@123', Validators.required],
    role: ['GENERAL_USER', Validators.required],
    email: ['', Validators.required],
    department: ['', Validators.required],
    delay: [1000, [Validators.required, Validators.min(0)]]
  });

  constructor(private adminService: AdminService, private fb: FormBuilder) {}

  ngOnInit(): void {
    this.loadUsers(1000);
  }

  loadUsers(delay: number): void {
    this.loading = true;
    this.adminService.getUsers(delay).subscribe({
      next: (users) => {
        this.users = users;
        this.loading = false;
      },
      error: () => {
        this.message = 'Unable to fetch users';
        this.loading = false;
      }
    });
  }

  createUser(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { delay, ...payload } = this.form.getRawValue();
    this.adminService.createUser(payload as any, Number(delay)).subscribe({
      next: () => {
        this.message = 'User created successfully';
        this.loadUsers(Number(delay));
      },
      error: (err) => (this.message = err?.error?.message || 'Create user failed')
    });
  }

  removeUser(userId: string): void {
    this.adminService.deleteUser(userId, 600).subscribe({
      next: () => {
        this.message = `User ${userId} removed`;
        this.loadUsers(300);
      },
      error: (err) => (this.message = err?.error?.message || 'Delete failed')
    });
  }
}
