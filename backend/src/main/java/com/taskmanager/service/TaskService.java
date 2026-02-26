package com.taskmanager.service;

import com.taskmanager.exception.InvalidTaskException;
import com.taskmanager.exception.TaskNotFoundException;
import com.taskmanager.model.Task;
import com.taskmanager.model.Task.Priority;
import com.taskmanager.model.Task.Status;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;
import java.util.stream.Collectors;

@Service
public class TaskService {

    private final Map<Long, Task> taskStore = new ConcurrentHashMap<>();
    private final AtomicLong idCounter = new AtomicLong(1);

    public TaskService() {
        // Pre-populate with sample tasks
        createTask(new Task(null, "Design Database Schema",
                "Create ER diagram and define table structures for the project", Status.TODO, "Alice", Priority.HIGH,
                LocalDate.now().plusDays(3)));
        createTask(new Task(null, "Setup CI/CD Pipeline", "Configure GitHub Actions for automated build and deployment",
                Status.IN_PROGRESS, "Bob", Priority.MEDIUM, LocalDate.now().plusDays(5)));
        createTask(new Task(null, "Write Unit Tests", "Add JUnit tests for service layer", Status.TODO, "Charlie",
                Priority.HIGH, LocalDate.now().plusDays(2)));
        createTask(
                new Task(null, "Code Review - Auth Module", "Review authentication implementation and security fixes",
                        Status.DONE, "Alice", Priority.CRITICAL, LocalDate.now().minusDays(1)));
        createTask(new Task(null, "API Documentation", "Create Swagger/OpenAPI documentation for all endpoints",
                Status.IN_PROGRESS, "Diana", Priority.LOW, LocalDate.now().plusDays(7)));
        createTask(new Task(null, "Bug Fix - Login Page", "Fix the login redirect issue on mobile browsers",
                Status.DONE, "Bob", Priority.HIGH, LocalDate.now().minusDays(2)));
    }

    public List<Task> getAllTasks() {
        return new ArrayList<>(taskStore.values());
    }

    public List<Task> getTasksByStatus(Status status) {
        return taskStore.values().stream()
                .filter(task -> task.getStatus() == status)
                .collect(Collectors.toList());
    }

    public Task getTaskById(Long id) {
        Task task = taskStore.get(id);
        if (task == null) {
            throw new TaskNotFoundException(id);
        }
        return task;
    }

    public Task createTask(Task task) {
        validateTask(task);
        Long id = idCounter.getAndIncrement();
        task.setId(id);
        if (task.getStatus() == null) {
            task.setStatus(Status.TODO);
        }
        if (task.getPriority() == null) {
            task.setPriority(Priority.MEDIUM);
        }
        taskStore.put(id, task);
        return task;
    }

    public Task updateTask(Long id, Task updatedTask) {
        if (!taskStore.containsKey(id)) {
            throw new TaskNotFoundException(id);
        }
        validateTask(updatedTask);
        updatedTask.setId(id);
        taskStore.put(id, updatedTask);
        return updatedTask;
    }

    public void deleteTask(Long id) {
        if (!taskStore.containsKey(id)) {
            throw new TaskNotFoundException(id);
        }
        taskStore.remove(id);
    }

    private void validateTask(Task task) {
        if (task.getTitle() == null || task.getTitle().trim().isEmpty()) {
            throw new InvalidTaskException("Task title is required");
        }
        if (task.getTitle().length() > 200) {
            throw new InvalidTaskException("Task title must be less than 200 characters");
        }
    }
}
