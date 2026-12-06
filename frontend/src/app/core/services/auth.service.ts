import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { ApiResponse } from '../models/api-response.model';
import {
  ChangePasswordRequest,
  LoginRequest,
  LoginResponse,
  RegisterRequest
} from '../models/auth.model';

const TOKEN_KEY = 'taskboard_token';
const USER_KEY = 'taskboard_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  currentUser = signal<LoginResponse | null>(this.loadStoredUser());

  private loadStoredUser(): LoginResponse | null {
    const raw = sessionStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  }

  getToken(): string | null {
    return sessionStorage.getItem(TOKEN_KEY);
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  register(payload: RegisterRequest): Observable<ApiResponse<string>> {
    return this.http.post<ApiResponse<string>>('/api/auth/register', payload);
  }

  login(payload: LoginRequest): Observable<ApiResponse<LoginResponse>> {
    return this.http.post<ApiResponse<LoginResponse>>('/api/auth/login', payload).pipe(
      tap((res) => {
        if (res.succeeded && res.data) {
          sessionStorage.setItem(TOKEN_KEY, res.data.token);
          sessionStorage.setItem(USER_KEY, JSON.stringify(res.data));
          this.currentUser.set(res.data);
        }
      })
    );
  }

  changePassword(payload: ChangePasswordRequest): Observable<ApiResponse<string>> {
    return this.http.put<ApiResponse<string>>('/api/auth/change-password', payload);
  }

  uploadPhoto(file: File): Observable<ApiResponse<string>> {
    const formData = new FormData();
    formData.append('file', file);

    return this.http.post<ApiResponse<string>>('/api/auth/upload-photo', formData).pipe(
      tap((res) => {
        if (res.succeeded && res.data) {
          const user = this.currentUser();
          if (user) {
            const updated = { ...user, profileImageUrl: res.data };
            sessionStorage.setItem(USER_KEY, JSON.stringify(updated));
            this.currentUser.set(updated);
          }
        }
      })
    );
  }

  logout(): void {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
    this.currentUser.set(null);
    this.router.navigate(['/login']);
  }
}
