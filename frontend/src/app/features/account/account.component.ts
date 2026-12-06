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
        <div class="profile-row">
          <div class="profile-grid">
            <div><strong>Full Name:</strong> {{ authService.currentUser()?.fullName || '—' }}</div>
            <div><strong>Username:</strong> {{ authService.currentUser()?.userName }}</div>
            <div><strong>Email:</strong> {{ authService.currentUser()?.email }}</div>
          </div>

          <div class="avatar-section">
            @if (previewUrl() || authService.currentUser()?.profileImageUrl) {
              <img
                class="avatar-img"
                [src]="previewUrl() || authService.currentUser()?.profileImageUrl"
                alt="Profile photo"
              />
            } @else {
              <div class="avatar-placeholder">
                {{ (authService.currentUser()?.fullName || authService.currentUser()?.userName || '?')[0].toUpperCase() }}
              </div>
            }

            <input
              #fileInput
              type="file"
              accept=".jpg,.jpeg,.png,.webp"
              style="display: none"
              (change)="onFileSelected($event)"
            />

            <div class="avatar-actions">
              <button type="button" class="btn btn-secondary btn-sm" (click)="fileInput.click()">
                Choose Photo
              </button>
              @if (selectedFile()) {
                <button
                  type="button"
                  class="btn btn-primary btn-sm"
                  [disabled]="uploading()"
                  (click)="uploadPhoto()"
                >
                  {{ uploading() ? 'Uploading...' : 'Upload' }}
                </button>
              }
            </div>

            @if (photoError()) {
              <div class="photo-msg error">{{ photoError() }}</div>
            }
            @if (photoSuccess()) {
              <div class="photo-msg success">{{ photoSuccess() }}</div>
            }
          </div>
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
      max-width: 680px;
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
    .profile-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 1.5rem;
      flex-wrap: wrap;
    }
    .profile-grid {
      display: grid;
      gap: 0.6rem;
      font-size: 0.95rem;
    }
    .avatar-section {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.6rem;
    }
    .avatar-img {
      width: 96px;
      height: 96px;
      border-radius: 50%;
      object-fit: cover;
      border: 2px solid #cbd5e1;
    }
    .avatar-placeholder {
      width: 96px;
      height: 96px;
      border-radius: 50%;
      background: #dbeafe;
      color: #1d4ed8;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 2rem;
      font-weight: 700;
      border: 2px solid #bfdbfe;
    }
    .avatar-actions {
      display: flex;
      gap: 0.4rem;
    }
    .photo-msg {
      font-size: 0.8rem;
      &.error { color: #dc2626; }
      &.success { color: #16a34a; }
    }
  `]
})
export class AccountComponent {
  private fb = inject(FormBuilder);
  authService = inject(AuthService);

  loading = signal(false);
  error = signal<string | null>(null);
  success = signal<string | null>(null);

  selectedFile = signal<File | null>(null);
  previewUrl = signal<string | null>(null);
  uploading = signal(false);
  photoError = signal<string | null>(null);
  photoSuccess = signal<string | null>(null);

  form = this.fb.nonNullable.group({
    currentPassword: ['', Validators.required],
    newPassword: ['', [Validators.required, Validators.minLength(6)]]
  });

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    this.photoError.set(null);
    this.photoSuccess.set(null);
    this.selectedFile.set(file);

    const reader = new FileReader();
    reader.onload = () => this.previewUrl.set(reader.result as string);
    reader.readAsDataURL(file);
  }

  uploadPhoto(): void {
    const file = this.selectedFile();
    if (!file) return;

    this.uploading.set(true);
    this.photoError.set(null);
    this.photoSuccess.set(null);

    this.authService.uploadPhoto(file).subscribe({
      next: (res) => {
        this.uploading.set(false);
        if (res.succeeded) {
          this.photoSuccess.set('Photo updated!');
          this.selectedFile.set(null);
          this.previewUrl.set(null);
        } else {
          this.photoError.set(res.errors?.join(', ') || 'Upload failed.');
        }
      },
      error: (err) => {
        this.uploading.set(false);
        this.photoError.set(err?.error?.errors?.join(', ') || 'Upload failed.');
      }
    });
  }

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
