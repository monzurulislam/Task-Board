export interface ApiResponse<T> {
  succeeded: boolean;
  data: T | null;
  errors: string[];
}

export interface IdResponse {
  id: string;
}
