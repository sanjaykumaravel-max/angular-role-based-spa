import { Component } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent {
  error = '';
  loading = false;

  readonly form = this.fb.group({
    userId: ['', Validators.required],
    password: ['', Validators.required],
    role: ['GENERAL_USER', Validators.required],
    delay: [1200, [Validators.required, Validators.min(0), Validators.max(10000)]]
  });

  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router) {}

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.error = '';
    this.loading = true;

    const { delay, ...payload } = this.form.getRawValue();
    this.auth.login(payload as any, Number(delay)).subscribe({
      next: () => {
        this.loading = false;
        this.router.navigate(['/dashboard'], { queryParams: { delay } });
      },
      error: (err) => {
        this.loading = false;
        this.error = err?.error?.message || 'Login failed';
      }
    });
  }
}
