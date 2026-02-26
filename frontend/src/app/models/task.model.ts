export interface Task {
    id?: number;
    title: string;
    description: string;
    status: TaskStatus;
    assignee: string;
    priority: TaskPriority;
    dueDate: string;
}

export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE';
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
