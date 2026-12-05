import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponse, IdResponse } from '../models/api-response.model';
import { Board, CreateBoardRequest, UpdateBoardRequest } from '../models/board.model';
import { TaskItem } from '../models/task-item.model';

@Injectable({ providedIn: 'root' })
export class BoardService {
  private http = inject(HttpClient);

  getMyBoards(): Observable<ApiResponse<Board[]>> {
    return this.http.get<ApiResponse<Board[]>>('/api/boards');
  }

  getBoardTasks(boardId: string): Observable<ApiResponse<TaskItem[]>> {
    return this.http.get<ApiResponse<TaskItem[]>>(`/api/boards/${boardId}/tasks`);
  }

  createBoard(payload: CreateBoardRequest): Observable<ApiResponse<IdResponse>> {
    return this.http.post<ApiResponse<IdResponse>>('/api/boards', payload);
  }

  updateBoard(id: string, payload: UpdateBoardRequest): Observable<ApiResponse<string>> {
    return this.http.put<ApiResponse<string>>(`/api/boards/${id}`, payload);
  }

  deleteBoard(id: string): Observable<ApiResponse<string>> {
    return this.http.delete<ApiResponse<string>>(`/api/boards/${id}`);
  }
}
