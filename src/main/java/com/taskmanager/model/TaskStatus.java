package com.taskmanager.model;

/**
 * Represents the Kanban column a task currently belongs to.
 */
public enum TaskStatus {
    NOT_STARTED("Not Started"),
    IN_PROGRESS("In-Progress"),
    DONE("Done");

    private final String displayName;

    TaskStatus(String displayName) {
        this.displayName = displayName;
    }

    public String getDisplayName() {
        return displayName;
    }
}
