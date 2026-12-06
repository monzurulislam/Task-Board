export interface RegisterRequest {
  fullName: string;
  userName: string;
  email: string;
  password: string;
}

export interface LoginRequest {
  userName: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  userName: string;
  email: string;
  fullName?: string;
  profileImageUrl?: string;
  expiresAt: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}
