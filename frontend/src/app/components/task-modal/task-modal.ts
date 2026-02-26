import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Task, TaskPriority, TaskStatus } from '../../models/task.model';

@Component({
    selector: 'app-task-modal',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './task-modal.html',
    styleUrl: './task-modal.css'
})
export class TaskModalComponent implements OnInit {
    @Input() task: Task | null = null;
    @Input() isOpen = false;
    @Output() close = new EventEmitter<void>();
    @Output() save = new EventEmitter<Task>();

    formTask: Task = this.getEmptyTask();
    isEditing = false;

    ngOnInit(): void {
        this.resetForm();
    }

    ngOnChanges(): void {
        this.resetForm();
    }

    resetForm(): void {
        if (this.task) {
            this.formTask = { ...this.task };
            this.isEditing = true;
        } else {
            this.formTask = this.getEmptyTask();
            this.isEditing = false;
        }
    }

    getEmptyTask(): Task {
        return {
            title: '',
            description: '',
            status: 'TODO',
            assignee: '',
            priority: 'MEDIUM',
            dueDate: new Date().toISOString().split('T')[0]
        };
    }

    onSubmit(): void {
        if (this.formTask.title.trim()) {
            this.save.emit({ ...this.formTask });
            this.onClose();
        }
    }

    onClose(): void {
        this.close.emit();
    }

    onBackdropClick(event: MouseEvent): void {
        if ((event.target as HTMLElement).classList.contains('modal-backdrop')) {
            this.onClose();
        }
    }

    statuses: TaskStatus[] = ['TODO', 'IN_PROGRESS', 'DONE'];
    priorities: TaskPriority[] = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];

    getStatusLabel(status: TaskStatus): string {
        const labels: Record<TaskStatus, string> = {
            'TODO': 'To Do',
            'IN_PROGRESS': 'In Progress',
            'DONE': 'Done'
        };
        return labels[status];
    }

    getPriorityLabel(priority: TaskPriority): string {
        const labels: Record<TaskPriority, string> = {
            'LOW': 'Low',
            'MEDIUM': 'Medium',
            'HIGH': 'High',
            'CRITICAL': 'Critical'
        };
        return labels[priority];
    }
}
