package com.taskmanager.controller;

import com.taskmanager.dto.MoveTaskRequest;
import com.taskmanager.dto.TaskRequest;
import com.taskmanager.model.Task;
import com.taskmanager.model.TaskStatus;
import com.taskmanager.repository.TaskRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/tasks")
public class TaskController {

    private final TaskRepository taskRepository;

    public TaskController(TaskRepository taskRepository) {
        this.taskRepository = taskRepository;
    }

    /** Flat list of every task, ordered by position. */
    @GetMapping
    public List<Task> getAllTasks() {
        return taskRepository.findAllByOrderByPositionAsc();
    }

    /** Tasks grouped by column - convenient for rendering the whole board in one call. */
    @GetMapping("/board")
    public Map<TaskStatus, List<Task>> getBoard() {
        Map<TaskStatus, List<Task>> board = new LinkedHashMap<>();
        for (TaskStatus status : TaskStatus.values()) {
            board.put(status, taskRepository.findByStatusOrderByPositionAsc(status));
        }
        return board;
    }

    @GetMapping("/{id}")
    public ResponseEntity<Task> getTask(@PathVariable Long id) {
        return taskRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Task createTask(@Valid @RequestBody TaskRequest request) {
        Task task = new Task();
        applyRequest(task, request);
        if (task.getStatus() == null) {
            task.setStatus(TaskStatus.NOT_STARTED);
        }
        if (request.getPosition() == null) {
            task.setPosition(nextPosition(task.getStatus()));
        }
        return taskRepository.save(task);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Task> updateTask(@PathVariable Long id, @Valid @RequestBody TaskRequest request) {
        return taskRepository.findById(id)
                .map(task -> {
                    applyRequest(task, request);
                    return ResponseEntity.ok(taskRepository.save(task));
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    /** Moves a task to a different column and/or position - used by the drag-and-drop UI. */
    @PatchMapping("/{id}/move")
    public ResponseEntity<Task> moveTask(@PathVariable Long id, @Valid @RequestBody MoveTaskRequest request) {
        return taskRepository.findById(id)
                .map(task -> {
                    task.setStatus(request.getStatus());
                    task.setPosition(request.getPosition() != null
                            ? request.getPosition()
                            : nextPosition(request.getStatus()));
                    return ResponseEntity.ok(taskRepository.save(task));
                })
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTask(@PathVariable Long id) {
        if (!taskRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        taskRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    private void applyRequest(Task task, TaskRequest request) {
        task.setTitle(request.getTitle());
        task.setDescription(request.getDescription());
        if (request.getStatus() != null) {
            task.setStatus(request.getStatus());
        }
        if (request.getPriority() != null) {
            task.setPriority(request.getPriority());
        }
        task.setDueDate(request.getDueDate());
        if (request.getPosition() != null) {
            task.setPosition(request.getPosition());
        }
    }

    private int nextPosition(TaskStatus status) {
        return taskRepository.findByStatusOrderByPositionAsc(status).size();
    }
}
