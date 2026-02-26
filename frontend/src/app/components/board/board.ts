import { Component, OnInit, ChangeDetectorRef, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CdkDragDrop, DragDropModule, moveItemInArray, transferArrayItem } from '@angular/cdk/drag-drop';
import { TaskService } from '../../services/task.service';
import { Task, TaskStatus, TaskPriority } from '../../models/task.model';
import { TaskModalComponent } from '../task-modal/task-modal';
import { DashboardComponent } from '../dashboard/dashboard';

@Component({
    selector: 'app-board',
    standalone: true,
    imports: [CommonModule, DragDropModule, TaskModalComponent, DashboardComponent],
    templateUrl: './board.html',
    styleUrl: './board.css'
})
export class BoardComponent implements OnInit {
    allTasks: Task[] = [];
    todoTasks: Task[] = [];
    inProgressTasks: Task[] = [];
    doneTasks: Task[] = [];

    isModalOpen = false;
    editingTask: Task | null = null;
    isLoading = true;
    errorMessage = '';

    constructor(
        private taskService: TaskService,
        private cdr: ChangeDetectorRef,
        private ngZone: NgZone
    ) { }

    ngOnInit(): void {
        this.loadTasks();
    }

    loadTasks(): void {
        this.isLoading = true;
        this.errorMessage = '';
        this.taskService.getAllTasks().subscribe({
            next: (tasks) => {
                this.ngZone.run(() => {
                    this.allTasks = tasks;
                    this.categorizeTasksByStatus();
                    this.isLoading = false;
                    this.cdr.detectChanges();
                });
            },
            error: (err) => {
                this.ngZone.run(() => {
                    this.errorMessage = 'Failed to load tasks. Make sure the backend is running on port 8080.';
                    this.isLoading = false;
                    this.cdr.detectChanges();
                });
                console.error('Error loading tasks:', err);
            }
        });
    }

    categorizeTasksByStatus(): void {
        this.todoTasks = this.allTasks.filter(t => t.status === 'TODO');
        this.inProgressTasks = this.allTasks.filter(t => t.status === 'IN_PROGRESS');
        this.doneTasks = this.allTasks.filter(t => t.status === 'DONE');
    }

    openCreateModal(): void {
        this.editingTask = null;
        this.isModalOpen = true;
    }

    openEditModal(task: Task): void {
        this.editingTask = { ...task };
        this.isModalOpen = true;
    }

    closeModal(): void {
        this.isModalOpen = false;
        this.editingTask = null;
    }

    onSaveTask(task: Task): void {
        if (task.id) {
            this.taskService.updateTask(task.id, task).subscribe({
                next: () => {
                    this.ngZone.run(() => this.loadTasks());
                },
                error: (err) => console.error('Error updating task:', err)
            });
        } else {
            this.taskService.createTask(task).subscribe({
                next: () => {
                    this.ngZone.run(() => this.loadTasks());
                },
                error: (err) => console.error('Error creating task:', err)
            });
        }
    }

    deleteTask(task: Task): void {
        if (task.id && confirm('Are you sure you want to delete this task?')) {
            this.taskService.deleteTask(task.id).subscribe({
                next: () => {
                    this.ngZone.run(() => this.loadTasks());
                },
                error: (err) => console.error('Error deleting task:', err)
            });
        }
    }

    moveTaskStatus(task: Task, newStatus: TaskStatus): void {
        const updatedTask = { ...task, status: newStatus };
        if (task.id) {
            this.taskService.updateTask(task.id, updatedTask).subscribe({
                next: () => {
                    this.ngZone.run(() => this.loadTasks());
                },
                error: (err) => console.error('Error moving task:', err)
            });
        }
    }

    drop(event: CdkDragDrop<Task[]>, newStatus: TaskStatus): void {
        if (event.previousContainer === event.container) {
            moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
        } else {
            const task = event.previousContainer.data[event.previousIndex];
            transferArrayItem(
                event.previousContainer.data,
                event.container.data,
                event.previousIndex,
                event.currentIndex
            );
            const updatedTask = { ...task, status: newStatus };
            if (task.id) {
                this.taskService.updateTask(task.id, updatedTask).subscribe({
                    next: () => {
                        this.ngZone.run(() => this.loadTasks());
                    },
                    error: (err) => {
                        console.error('Error updating task status:', err);
                        this.ngZone.run(() => this.loadTasks());
                    }
                });
            }
        }
    }

    getPriorityClass(priority: TaskPriority): string {
        return `priority-${priority.toLowerCase()}`;
    }

    getPriorityIcon(priority: TaskPriority): string {
        const icons: Record<TaskPriority, string> = {
            'LOW': '🟢',
            'MEDIUM': '🟡',
            'HIGH': '🟠',
            'CRITICAL': '🔴'
        };
        return icons[priority];
    }

    getStatusColumnClass(status: TaskStatus): string {
        const classes: Record<TaskStatus, string> = {
            'TODO': 'column-todo',
            'IN_PROGRESS': 'column-in-progress',
            'DONE': 'column-done'
        };
        return classes[status];
    }

    isOverdue(dueDate: string): boolean {
        if (!dueDate) return false;
        return new Date(dueDate) < new Date();
    }
}
