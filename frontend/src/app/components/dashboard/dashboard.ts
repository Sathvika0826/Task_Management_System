import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Task, TaskStatus } from '../../models/task.model';
import { TaskCountPipe } from '../../pipes/task-count.pipe';

@Component({
    selector: 'app-dashboard',
    standalone: true,
    imports: [CommonModule, TaskCountPipe],
    templateUrl: './dashboard.html',
    styleUrl: './dashboard.css'
})
export class DashboardComponent {
    @Input() tasks: Task[] = [];

    get todoCount(): number {
        return this.tasks.filter(t => t.status === 'TODO').length;
    }

    get inProgressCount(): number {
        return this.tasks.filter(t => t.status === 'IN_PROGRESS').length;
    }

    get doneCount(): number {
        return this.tasks.filter(t => t.status === 'DONE').length;
    }

    get totalCount(): number {
        return this.tasks.length;
    }

    get completionRate(): number {
        if (this.totalCount === 0) return 0;
        return Math.round((this.doneCount / this.totalCount) * 100);
    }

    get highPriorityCount(): number {
        return this.tasks.filter(t => t.priority === 'HIGH' || t.priority === 'CRITICAL').length;
    }
}
