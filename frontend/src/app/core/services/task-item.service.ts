import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponse, IdResponse } from '../models/api-response.model';
import {
  CreateTaskItemRequest,
  TaskStatus,
  UpdateTaskItemRequest
} from '../models/task-item.model';

@Injectable({ providedIn: 'root' })
export class TaskItemService {
  private http = inject(HttpClient);

  createTask(payload: CreateTaskItemRequest): Observable<ApiResponse<IdResponse>> {
    return this.http.post<ApiResponse<IdResponse>>('/api/taskitems', payload);
  }

  updateTask(id: string, payload: UpdateTaskItemRequest): Observable<ApiResponse<string>> {
    return this.http.put<ApiResponse<string>>(`/api/taskitems/${id}`, payload);
  }

  updateStatus(id: string, status: TaskStatus): Observable<ApiResponse<string>> {
    return this.http.patch<ApiResponse<string>>(`/api/taskitems/${id}/status`, { status });
  }

  deleteTask(id: string): Observable<ApiResponse<string>> {
    return this.http.delete<ApiResponse<string>>(`/api/taskitems/${id}`);
  }
}
