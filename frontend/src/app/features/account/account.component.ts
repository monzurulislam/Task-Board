import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-account',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="account-page">
      <div class="top-bar">
        <a routerLink="/board" class="btn btn-secondary btn-sm">← Back to Boards</a>
        <button class="btn btn-secondary btn-sm" (click)="authService.logout()">Logout</button>
      </div>

      <div class="card">
        <h2>Profile</h2>
        <div class="profile-grid">
          <div><strong>Full Name:</strong> {{ authService.currentUser()?.fullName || '—' }}</div>
          <div><strong>Username:</strong> {{ authService.currentUser()?.userName }}</div>
          <div><strong>Email:</strong> {{ authService.currentUser()?.email }}</div>
        </div>
      </div>

      <div class="card">
        <h2>Change Password</h2>

        @if (error()) {
          <div class="alert-error">{{ error() }}</div>
        }
        @if (success()) {
          <div class="alert-success">{{ success() }}</div>
        }

        <form [formGroup]="form" (ngSubmit)="onSubmit()">
          <div class="form-group">
            <label for="currentPassword">Current Password</label>
            <input id="currentPassword" type="password" formControlName="currentPassword" />
          </div>

          <div class="form-group">
            <label for="newPassword">New Password</label>
            <input id="newPassword" type="password" formControlName="newPassword" />
          </div>

          <button class="btn btn-primary" type="submit" [disabled]="loading() || form.invalid">
            {{ loading() ? 'Updating...' : 'Update Password' }}
          </button>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .account-page {
      max-width: 640px;
      margin: 2rem auto;
      padding: 0 1rem;
    }
    .top-bar {
      display: flex;
      justify-content: space-between;
      margin-bottom: 1.25rem;
    }
    .card {
      background: #ffffff;
      padding: 1.5rem;
      border-radius: 10px;
      box-shadow: 0 2px 10px rgba(15, 23, 42, 0.06);
      margin-bottom: 1.25rem;
    }
    h2 {
      margin: 0 0 1rem;
      font-size: 1.15rem;
    }
    .profile-grid {
      display: grid;
      gap: 0.5rem;
      font-size: 0.95rem;
    }
  `]
})
export class AccountComponent {
  private fb = inject(FormBuilder);
  authService = inject(AuthService);

  loading = signal(false);
  error = signal<string | null>(null);
  success = signal<string | null>(null);

  form = this.fb.nonNullable.group({
    currentPassword: ['', Validators.required],
    newPassword: ['', [Validators.required, Validators.minLength(6)]]
  });

  onSubmit(): void {
    if (this.form.invalid) return;
    this.loading.set(true);
    this.error.set(null);
    this.success.set(null);

    this.authService.changePassword(this.form.getRawValue()).subscribe({
      next: (res) => {
        this.loading.set(false);
        if (res.succeeded) {
          this.success.set('Password changed successfully.');
          this.form.reset();
        } else {
          this.error.set(res.errors?.join(', ') || 'Failed to change password.');
        }
      },
      error: (err) => {
        this.loading.set(false);
        this.error.set(err?.error?.errors?.join(', ') || 'Failed to change password.');
      }
    });
  }
}
