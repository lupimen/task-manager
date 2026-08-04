package com.taskmanager.dto;

import com.taskmanager.model.TaskStatus;
import jakarta.validation.constraints.NotNull;

public class MoveTaskRequest {

    @NotNull(message = "Status is required")
    private TaskStatus status;

    /**
     * Target position within the destination column (0-based).
     * Optional - if omitted the task is appended to the end of the column.
     */
    private Integer position;

    public TaskStatus getStatus() {
        return status;
    }

    public void setStatus(TaskStatus status) {
        this.status = status;
    }

    public Integer getPosition() {
        return position;
    }

    public void setPosition(Integer position) {
        this.position = position;
    }
}
