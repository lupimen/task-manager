package com.taskmanager.config;

import com.taskmanager.model.Priority;
import com.taskmanager.model.Task;
import com.taskmanager.model.TaskStatus;
import com.taskmanager.repository.TaskRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.LocalDate;

@Component
public class DataSeeder implements CommandLineRunner {

    private final TaskRepository taskRepository;

    public DataSeeder(TaskRepository taskRepository) {
        this.taskRepository = taskRepository;
    }

    @Override
    public void run(String... args) {
        if (taskRepository.count() > 0) {
            return;
        }

        seed("Set up project repository", "Initialize the repo and push the first commit.",
                TaskStatus.DONE, Priority.MEDIUM, LocalDate.now().minusDays(2), 0);
        seed("Design database schema", "Model tasks, statuses and priorities.",
                TaskStatus.DONE, Priority.HIGH, LocalDate.now().minusDays(1), 1);
        seed("Build REST API", "Implement CRUD endpoints and the move/reorder action.",
                TaskStatus.IN_PROGRESS, Priority.HIGH, LocalDate.now().plusDays(2), 0);
        seed("Wire up drag-and-drop board", "Hook the Kanban UI up to the API.",
                TaskStatus.IN_PROGRESS, Priority.MEDIUM, LocalDate.now().plusDays(3), 1);
        seed("Write API documentation", "Document endpoints for the team.",
                TaskStatus.NOT_STARTED, Priority.LOW, LocalDate.now().plusDays(7), 0);
        seed("Add authentication", "Restrict the board to signed-in users.",
                TaskStatus.NOT_STARTED, Priority.MEDIUM, LocalDate.now().plusDays(10), 1);
    }

    private void seed(String title, String description, TaskStatus status, Priority priority,
                       LocalDate dueDate, int position) {
        Task task = new Task();
        task.setTitle(title);
        task.setDescription(description);
        task.setStatus(status);
        task.setPriority(priority);
        task.setDueDate(dueDate);
        task.setPosition(position);
        taskRepository.save(task);
    }
}
