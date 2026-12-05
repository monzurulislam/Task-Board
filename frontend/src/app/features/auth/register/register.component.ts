import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="auth-page">
      <div class="auth-card">
        <h1>Create Account</h1>
        <p class="subtitle">Register to start organizing your tasks</p>

        @if (error()) {
          <div class="alert-error">{{ error() }}</div>
        }
        @if (success()) {
          <div class="alert-success">{{ success() }}</div>
        }

        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          <div class="form-group">
            <label for="fullName">Full Name</label>
            <input id="fullName" type="text" formControlName="fullName" placeholder="John Doe" />
          </div>

          <div class="form-group">
            <label for="userName">Username</label>
            <input id="userName" type="text" formControlName="userName" placeholder="johndoe" />
          </div>

          <div class="form-group">
            <label for="email">Email</label>
            <input id="email" type="email" formControlName="email" placeholder="john@example.com" />
          </div>

          <div class="form-group">
            <label for="password">Password</label>
            <input id="password" type="password" formControlName="password" placeholder="Min 6 characters" />
          </div>

          <button class="btn btn-primary full-width" type="submit" [disabled]="loading() || form.invalid">
            {{ loading() ? 'Creating account...' : 'Register' }}
          </button>
        </form>

        <p class="footer-link">
          Already have an account? <a routerLink="/login">Sign in</a>
        </p>
      </div>
    </div>
  `,
  styles: [`
    .auth-page {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 1rem;
    }
    .auth-card {
      width: 100%;
      max-width: 420px;
      background: #ffffff;
      padding: 2rem;
      border-radius: 10px;
      box-shadow: 0 4px 20px rgba(15, 23, 42, 0.08);
    }
    h1 {
      margin: 0 0 0.25rem;
      font-size: 1.5rem;
    }
    .subtitle {
      margin: 0 0 1.5rem;
      color: #64748b;
      font-size: 0.9rem;
    }
    .full-width {
      width: 100%;
    }
    .footer-link {
      margin: 1.25rem 0 0;
      text-align: center;
      font-size: 0.88rem;
      color: #64748b;
    }
  `]
})
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);

  loading = signal(false);
  error = signal<string | null>(null);
  success = signal<string | null>(null);

  form = this.fb.nonNullable.group({
    fullName: ['', [Validators.required, Validators.maxLength(100)]],
    userName: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(50)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  onSubmit(): void {
    if (this.form.invalid) return;
    this.loading.set(true);
    this.error.set(null);
    this.success.set(null);

    const payload = this.form.getRawValue();
    this.authService.register(payload).subscribe({
      next: (res) => {
        this.loading.set(false);
        if (res.succeeded) {
          this.success.set('Account created successfully! Redirecting to login...');
          this.form.reset();
          setTimeout(() => {
            this.router.navigate(['/login'], { queryParams: { registered: 'true' } });
          }, 1500);
        } else {
          this.error.set(res.errors?.join(', ') || 'Registration failed.');
        }
      },
      error: (err) => {
        this.loading.set(false);
        const msg = err?.error?.errors?.join(', ') || 'Registration failed.';
        this.error.set(msg);
      }
    });
  }
}
