import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { BoardService } from '../../core/services/board.service';
import { TaskItemService } from '../../core/services/task-item.service';
import { Board } from '../../core/models/board.model';
import { TaskItem, TaskPriority, TaskStatus } from '../../core/models/task-item.model';

interface KanbanColumn {
  status: TaskStatus;
  label: string;
}

@Component({
  selector: 'app-board',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="layout">
      <header class="navbar">
        <div class="brand">Task Board</div>
        <div class="nav-actions">
          <span class="user-name">{{ authService.currentUser()?.fullName || authService.currentUser()?.userName }}</span>
          <a routerLink="/account" class="btn btn-secondary btn-sm">Account</a>
          <button class="btn btn-secondary btn-sm" (click)="authService.logout()">Logout</button>
        </div>
      </header>

      <div class="workspace">
        <aside class="sidebar">
          <div class="sidebar-header">
            <h2>My Boards</h2>
            <button class="btn btn-primary btn-sm" (click)="openNewBoardForm()">+ New</button>
          </div>

          @if (showNewBoardForm()) {
            <form class="inline-form" (ngSubmit)="createBoard()">
              <input
                type="text"
                [(ngModel)]="newBoardTitle"
                name="newBoardTitle"
                placeholder="Board title"
                required
              />
              <div class="inline-actions">
                <button type="submit" class="btn btn-primary btn-sm">Add</button>
                <button type="button" class="btn btn-secondary btn-sm" (click)="showNewBoardForm.set(false)">Cancel</button>
              </div>
            </form>
          }

          <ul class="board-list">
            @for (board of boards(); track board.id) {
              <li
                [class.active]="selectedBoard()?.id === board.id"
                (click)="selectBoard(board)"
              >
                <span class="board-title">{{ board.title }}</span>
              </li>
            } @empty {
              <li class="empty-boards">No boards yet. Create one!</li>
            }
          </ul>
        </aside>

        <main class="main-content">
          @if (error()) {
            <div class="alert-error">{{ error() }}</div>
          }

          @if (selectedBoard(); as board) {
            <div class="board-header">
              <div>
                @if (editingBoard()) {
                  <div class="rename-row">
                    <input type="text" [(ngModel)]="editBoardTitle" />
                    <button class="btn btn-primary btn-sm" (click)="saveBoardRename()">Save</button>
                    <button class="btn btn-secondary btn-sm" (click)="editingBoard.set(false)">Cancel</button>
                  </div>
                } @else {
                  <h1>{{ board.title }}</h1>
                  @if (board.description) {
                    <p class="board-desc">{{ board.description }}</p>
                  }
                }
              </div>

              <div class="board-actions">
                <button class="btn btn-primary btn-sm" (click)="openTaskModal()">+ Add Task</button>
                <button class="btn btn-secondary btn-sm" (click)="startRenameBoard(board)">Rename</button>
                <button class="btn btn-danger btn-sm" (click)="deleteBoard(board.id)">Delete</button>
              </div>
            </div>

            <div class="kanban-grid">
              @for (col of columns; track col.status) {
                <section class="kanban-column">
                  <div class="column-header">
                    <h3>{{ col.label }}</h3>
                    <span class="count">{{ tasksByStatus(col.status).length }}</span>
                  </div>

                  <div class="task-list">
                    @for (task of tasksByStatus(col.status); track task.id) {
                      <article class="task-card">
                        <div class="task-top">
                          <span class="priority-badge" [class]="'priority-' + task.priority">
                            {{ priorityLabel(task.priority) }}
                          </span>
                          <div class="task-card-actions">
                            <button class="icon-btn" title="Edit" (click)="openTaskModal(task)">Edit</button>
                            <button class="icon-btn danger" title="Delete" (click)="deleteTask(task.id)">Del</button>
                          </div>
                        </div>

                        <h4>{{ task.title }}</h4>
                        @if (task.description) {
                          <p class="task-desc">{{ task.description }}</p>
                        }
                        @if (task.dueDate) {
                          <p class="due-date">Due: {{ task.dueDate | date:'mediumDate' }}</p>
                        }

                        <div class="move-buttons">
                          @if (task.status > TaskStatus.Todo) {
                            <button class="btn btn-secondary btn-sm" (click)="moveTask(task, task.status - 1)">←</button>
                          }
                          @if (task.status < TaskStatus.Done) {
                            <button class="btn btn-secondary btn-sm" (click)="moveTask(task, task.status + 1)">→</button>
                          }
                        </div>
                      </article>
                    } @empty {
                      <div class="empty-col">No tasks</div>
                    }
                  </div>
                </section>
              }
            </div>
          } @else {
            <div class="empty-state">
              <h2>Select or create a board</h2>
              <p>Use the sidebar on the left to create your first Kanban board.</p>
            </div>
          }
        </main>
      </div>

      @if (showTaskModal()) {
        <div class="modal-backdrop" (click)="closeTaskModal()">
          <div class="modal" (click)="$event.stopPropagation()">
            <h3>{{ editingTaskId() ? 'Edit Task' : 'New Task' }}</h3>

            <form [formGroup]="taskForm" (ngSubmit)="saveTask()">
              <div class="form-group">
                <label>Title</label>
                <input type="text" formControlName="title" placeholder="Task title" />
              </div>

              <div class="form-group">
                <label>Description</label>
                <textarea rows="3" formControlName="description" placeholder="Optional details"></textarea>
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label>Priority</label>
                  <select formControlName="priority">
                    <option [ngValue]="0">Low</option>
                    <option [ngValue]="1">Medium</option>
                    <option [ngValue]="2">High</option>
                  </select>
                </div>

                @if (editingTaskId()) {
                  <div class="form-group">
                    <label>Status</label>
                    <select formControlName="status">
                      <option [ngValue]="0">To Do</option>
                      <option [ngValue]="1">In Progress</option>
                      <option [ngValue]="2">In Review</option>
                      <option [ngValue]="3">Done</option>
                    </select>
                  </div>
                }
              </div>

              <div class="form-group">
                <label>Due Date</label>
                <input type="date" formControlName="dueDate" />
              </div>

              <div class="modal-actions">
                <button type="button" class="btn btn-secondary" (click)="closeTaskModal()">Cancel</button>
                <button type="submit" class="btn btn-primary" [disabled]="taskForm.invalid">
                  {{ editingTaskId() ? 'Save Changes' : 'Create Task' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .layout {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
    }
    .navbar {
      height: 56px;
      background: #0f172a;
      color: #ffffff;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 1.25rem;
    }
    .brand {
      font-weight: 700;
      font-size: 1.1rem;
    }
    .nav-actions {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }
    .user-name {
      font-size: 0.9rem;
      color: #cbd5e1;
    }
    .workspace {
      flex: 1;
      display: flex;
      min-height: 0;
    }
    .sidebar {
      width: 260px;
      background: #ffffff;
      border-right: 1px solid #e2e8f0;
      padding: 1rem;
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }
    .sidebar-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      h2 {
        margin: 0;
        font-size: 1rem;
      }
    }
    .inline-form {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      input {
        padding: 0.45rem 0.6rem;
        border: 1px solid #cbd5e1;
        border-radius: 6px;
      }
    }
    .inline-actions {
      display: flex;
      gap: 0.4rem;
    }
    .board-list {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 0.3rem;
      li {
        padding: 0.55rem 0.75rem;
        border-radius: 6px;
        cursor: pointer;
        font-size: 0.92rem;
        &:hover {
          background: #f1f5f9;
        }
        &.active {
          background: #dbeafe;
          color: #1d4ed8;
          font-weight: 600;
        }
      }
      .empty-boards {
        color: #64748b;
        cursor: default;
        &:hover { background: transparent; }
      }
    }
    .main-content {
      flex: 1;
      padding: 1.25rem;
      overflow-x: auto;
    }
    .board-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 1rem;
      margin-bottom: 1.25rem;
      h1 {
        margin: 0;
        font-size: 1.4rem;
      }
      .board-desc {
        margin: 0.25rem 0 0;
        color: #64748b;
        font-size: 0.9rem;
      }
    }
    .rename-row {
      display: flex;
      gap: 0.5rem;
      align-items: center;
      input {
        padding: 0.4rem 0.6rem;
        border: 1px solid #cbd5e1;
        border-radius: 6px;
        font-size: 1rem;
      }
    }
    .board-actions {
      display: flex;
      gap: 0.5rem;
      flex-wrap: wrap;
    }
    .kanban-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(230px, 1fr));
      gap: 1rem;
      align-items: start;
    }
    .kanban-column {
      background: #e2e8f0;
      border-radius: 8px;
      padding: 0.75rem;
    }
    .column-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.75rem;
      h3 {
        margin: 0;
        font-size: 0.95rem;
      }
      .count {
        background: #cbd5e1;
        border-radius: 999px;
        padding: 0.1rem 0.5rem;
        font-size: 0.78rem;
        font-weight: 600;
      }
    }
    .task-list {
      display: flex;
      flex-direction: column;
      gap: 0.65rem;
    }
    .task-card {
      background: #ffffff;
      border-radius: 8px;
      padding: 0.75rem;
      box-shadow: 0 1px 4px rgba(15, 23, 42, 0.08);
      h4 {
        margin: 0.4rem 0 0.25rem;
        font-size: 0.95rem;
      }
      .task-desc {
        margin: 0 0 0.5rem;
        font-size: 0.84rem;
        color: #475569;
      }
      .due-date {
        margin: 0 0 0.5rem;
        font-size: 0.78rem;
        color: #64748b;
      }
    }
    .task-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .priority-badge {
      font-size: 0.72rem;
      font-weight: 600;
      padding: 0.15rem 0.45rem;
      border-radius: 4px;
      &.priority-0 { background: #e0f2fe; color: #0369a1; }
      &.priority-1 { background: #fef3c7; color: #b45309; }
      &.priority-2 { background: #fee2e2; color: #b91c1c; }
    }
    .task-card-actions {
      display: flex;
      gap: 0.35rem;
    }
    .icon-btn {
      background: transparent;
      border: none;
      color: #475569;
      font-size: 0.76rem;
      cursor: pointer;
      padding: 0.1rem 0.25rem;
      &:hover { color: #1e293b; text-decoration: underline; }
      &.danger:hover { color: #dc2626; }
    }
    .move-buttons {
      display: flex;
      gap: 0.35rem;
      justify-content: flex-end;
    }
    .empty-col {
      text-align: center;
      padding: 1rem 0.5rem;
      color: #64748b;
      font-size: 0.85rem;
    }
    .empty-state {
      text-align: center;
      margin-top: 4rem;
      color: #64748b;
    }
    .modal-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(15, 23, 42, 0.45);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 1rem;
      z-index: 50;
    }
    .modal {
      width: 100%;
      max-width: 460px;
      background: #ffffff;
      border-radius: 10px;
      padding: 1.5rem;
      h3 {
        margin: 0 0 1rem;
      }
    }
    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 0.75rem;
    }
    .modal-actions {
      display: flex;
      justify-content: flex-end;
      gap: 0.5rem;
      margin-top: 1rem;
    }
  `]
})
export class BoardComponent implements OnInit {
  private fb = inject(FormBuilder);
  private boardService = inject(BoardService);
  private taskService = inject(TaskItemService);
  authService = inject(AuthService);

  readonly TaskStatus = TaskStatus;
  readonly columns: KanbanColumn[] = [
    { status: TaskStatus.Todo, label: 'To Do' },
    { status: TaskStatus.InProgress, label: 'In Progress' },
    { status: TaskStatus.InReview, label: 'In Review' },
    { status: TaskStatus.Done, label: 'Done' }
  ];

  boards = signal<Board[]>([]);
  selectedBoard = signal<Board | null>(null);
  tasks = signal<TaskItem[]>([]);
  error = signal<string | null>(null);

  showNewBoardForm = signal(false);
  newBoardTitle = '';

  editingBoard = signal(false);
  editBoardTitle = '';

  showTaskModal = signal(false);
  editingTaskId = signal<string | null>(null);

  taskForm = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.maxLength(100)]],
    description: ['', Validators.maxLength(500)],
    priority: [TaskPriority.Medium],
    status: [TaskStatus.Todo],
    dueDate: ['']
  });

  ngOnInit(): void {
    this.loadBoards();
  }

  tasksByStatus(status: TaskStatus): TaskItem[] {
    return this.tasks().filter((t) => t.status === status);
  }

  priorityLabel(priority: TaskPriority): string {
    switch (priority) {
      case TaskPriority.Low: return 'Low';
      case TaskPriority.High: return 'High';
      default: return 'Medium';
    }
  }

  loadBoards(selectId?: string): void {
    this.boardService.getMyBoards().subscribe({
      next: (res) => {
        const list = res.data ?? [];
        this.boards.set(list);
        const target = selectId
          ? list.find((b) => b.id === selectId) ?? list[0] ?? null
          : list[0] ?? null;
        if (target) {
          this.selectBoard(target);
        } else {
          this.selectedBoard.set(null);
          this.tasks.set([]);
        }
      },
      error: () => this.error.set('Failed to load boards.')
    });
  }

  selectBoard(board: Board): void {
    this.selectedBoard.set(board);
    this.editingBoard.set(false);
    this.loadTasks(board.id);
  }

  loadTasks(boardId: string): void {
    this.boardService.getBoardTasks(boardId).subscribe({
      next: (res) => this.tasks.set(res.data ?? []),
      error: () => this.error.set('Failed to load tasks.')
    });
  }

  openNewBoardForm(): void {
    this.newBoardTitle = '';
    this.showNewBoardForm.set(true);
  }

  createBoard(): void {
    const title = this.newBoardTitle.trim();
    if (!title) return;

    this.boardService.createBoard({ title }).subscribe({
      next: (res) => {
        this.showNewBoardForm.set(false);
        this.loadBoards(res.data?.id);
      },
      error: (err) => this.error.set(err?.error?.errors?.join(', ') || 'Failed to create board.')
    });
  }

  startRenameBoard(board: Board): void {
    this.editBoardTitle = board.title;
    this.editingBoard.set(true);
  }

  saveBoardRename(): void {
    const board = this.selectedBoard();
    const title = this.editBoardTitle.trim();
    if (!board || !title) return;

    this.boardService.updateBoard(board.id, { title, description: board.description }).subscribe({
      next: () => {
        this.editingBoard.set(false);
        this.loadBoards(board.id);
      },
      error: (err) => this.error.set(err?.error?.errors?.join(', ') || 'Failed to rename board.')
    });
  }

  deleteBoard(boardId: string): void {
    if (!confirm('Delete this board and all its tasks?')) return;
    this.boardService.deleteBoard(boardId).subscribe({
      next: () => this.loadBoards(),
      error: () => this.error.set('Failed to delete board.')
    });
  }

  openTaskModal(task?: TaskItem): void {
    if (task) {
      this.editingTaskId.set(task.id);
      this.taskForm.patchValue({
        title: task.title,
        description: task.description ?? '',
        priority: task.priority,
        status: task.status,
        dueDate: task.dueDate ? task.dueDate.substring(0, 10) : ''
      });
    } else {
      this.editingTaskId.set(null);
      this.taskForm.reset({
        title: '',
        description: '',
        priority: TaskPriority.Medium,
        status: TaskStatus.Todo,
        dueDate: ''
      });
    }
    this.showTaskModal.set(true);
  }

  closeTaskModal(): void {
    this.showTaskModal.set(false);
  }

  saveTask(): void {
    const board = this.selectedBoard();
    if (!board || this.taskForm.invalid) return;

    const val = this.taskForm.getRawValue();
    const dueDate = val.dueDate ? new Date(val.dueDate).toISOString() : null;
    const taskId = this.editingTaskId();

    if (taskId) {
      this.taskService.updateTask(taskId, {
        title: val.title,
        description: val.description || undefined,
        priority: val.priority,
        status: val.status,
        dueDate
      }).subscribe({
        next: () => {
          this.closeTaskModal();
          this.loadTasks(board.id);
        },
        error: (err) => this.error.set(err?.error?.errors?.join(', ') || 'Failed to update task.')
      });
    } else {
      this.taskService.createTask({
        boardId: board.id,
        title: val.title,
        description: val.description || undefined,
        priority: val.priority,
        dueDate
      }).subscribe({
        next: () => {
          this.closeTaskModal();
          this.loadTasks(board.id);
        },
        error: (err) => this.error.set(err?.error?.errors?.join(', ') || 'Failed to create task.')
      });
    }
  }

  moveTask(task: TaskItem, newStatus: TaskStatus): void {
    const board = this.selectedBoard();
    if (!board) return;

    this.taskService.updateStatus(task.id, newStatus).subscribe({
      next: () => this.loadTasks(board.id),
      error: () => this.error.set('Failed to move task.')
    });
  }

  deleteTask(taskId: string): void {
    const board = this.selectedBoard();
    if (!board) return;

    this.taskService.deleteTask(taskId).subscribe({
      next: () => this.loadTasks(board.id),
      error: () => this.error.set('Failed to delete task.')
    });
  }
}
