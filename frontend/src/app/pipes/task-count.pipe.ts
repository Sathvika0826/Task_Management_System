import { Pipe, PipeTransform } from '@angular/core';
import { Task, TaskStatus } from '../models/task.model';

@Pipe({
    name: 'taskCount',
    standalone: true
})
export class TaskCountPipe implements PipeTransform {
    transform(tasks: Task[], status: TaskStatus): number {
        if (!tasks) return 0;
        return tasks.filter(task => task.status === status).length;
    }
}
