import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="auth-page">
      <div class="auth-card">
        <h1>Task Board</h1>
        <p class="subtitle">Sign in to manage your boards and tasks</p>

        @if (error()) {
          <div class="alert-error">{{ error() }}</div>
        }
        @if (info()) {
          <div class="alert-success">{{ info() }}</div>
        }

        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          <div class="form-group">
            <label for="userName">Username</label>
            <input id="userName" type="text" formControlName="userName" placeholder="e.g. admin" />
          </div>

          <div class="form-group">
            <label for="password">Password</label>
            <input id="password" type="password" formControlName="password" placeholder="Enter password" />
          </div>

          <button class="btn btn-primary full-width" type="submit" [disabled]="loading() || form.invalid">
            {{ loading() ? 'Signing in...' : 'Sign In' }}
          </button>
        </form>

        <p class="footer-link">
          Don't have an account? <a routerLink="/register">Create one</a>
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
      max-width: 400px;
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
export class LoginComponent implements OnInit {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  loading = signal(false);
  error = signal<string | null>(null);
  info = signal<string | null>(null);

  ngOnInit(): void {
    if (this.route.snapshot.queryParamMap.get('registered') === 'true') {
      this.info.set('Account created successfully! Please sign in with your username and password.');
    }
  }

  form = this.fb.nonNullable.group({
    userName: ['', Validators.required],
    password: ['', Validators.required]
  });

  onSubmit(): void {
    if (this.form.invalid) return;
    this.loading.set(true);
    this.error.set(null);

    this.authService.login(this.form.getRawValue()).subscribe({
      next: (res) => {
        this.loading.set(false);
        if (res.succeeded) {
          this.router.navigate(['/board']);
        } else {
          this.error.set(res.errors?.join(', ') || 'Login failed.');
        }
      },
      error: (err) => {
        this.loading.set(false);
        const msg = err?.error?.errors?.join(', ') || 'Invalid username or password.';
        this.error.set(msg);
      }
    });
  }
}
