# Waypoint — Task Manager (Kanban)

A small full-stack task manager built with **Java 17 + Spring Boot 3**, backed by an
embedded **H2** database, with a drag-and-drop **Kanban board** front end (plain
HTML/CSS/JS — no build step required).

Board columns map to the task status:

| Column        | Status enum value |
|---------------|--------------------|
| Not Started   | `NOT_STARTED`      |
| In-Progress   | `IN_PROGRESS`      |
| Done          | `DONE`             |

## Requirements

- Java 17+
- Maven 3.8+ (or use the included `mvnw` if you add the wrapper — see below)

## Running the app

```bash
cd task-manager
mvn spring-boot:run
```

Then open **http://localhost:8080** in your browser. A handful of sample tasks
are seeded automatically the first time you run it.

Data is stored in an H2 file database under `./data/taskmanager.mv.db`, so your
tasks persist across restarts. Delete that folder if you want to start fresh.

An H2 web console is available at **http://localhost:8080/h2-console** for
inspecting the database directly (JDBC URL:
`jdbc:h2:file:./data/taskmanager;AUTO_SERVER=TRUE`, user `sa`, empty password).

## Building a runnable jar

```bash
mvn clean package
java -jar target/task-manager-1.0.0.jar
```

## REST API

All endpoints are under `/api/tasks`.

| Method | Path                | Description                                   |
|--------|---------------------|------------------------------------------------|
| GET    | `/api/tasks`        | List all tasks                                 |
| GET    | `/api/tasks/board`  | Tasks grouped by column (`NOT_STARTED`, `IN_PROGRESS`, `DONE`) |
| GET    | `/api/tasks/{id}`   | Get one task                                    |
| POST   | `/api/tasks`        | Create a task                                   |
| PUT    | `/api/tasks/{id}`   | Update a task's fields                          |
| PATCH  | `/api/tasks/{id}/move` | Move a task to a different column/position   |
| DELETE | `/api/tasks/{id}`   | Delete a task                                   |

### Example: create a task

```bash
curl -X POST http://localhost:8080/api/tasks \
  -H "Content-Type: application/json" \
  -d '{
        "title": "Write release notes",
        "description": "Summarize what shipped this sprint",
        "status": "NOT_STARTED",
        "priority": "MEDIUM",
        "dueDate": "2026-08-10"
      }'
```

### Example: move a task to "Done"

```bash
curl -X PATCH http://localhost:8080/api/tasks/1/move \
  -H "Content-Type: application/json" \
  -d '{"status": "DONE"}'
```

## Project layout

```
src/main/java/com/taskmanager/
  TaskManagerApplication.java   # entry point
  model/                        # Task, TaskStatus, Priority (JPA entity + enums)
  repository/                   # Spring Data JPA repository
  controller/                   # REST controller + validation error handling
  dto/                           # request payloads (create/update, move)
  config/                        # sample-data seeder
src/main/resources/
  application.properties         # datasource + JPA config
  static/                         # the Kanban board UI (index.html, style.css, app.js)
```

## Notes on the UI

- Drag any card between columns to change its status (calls `PATCH /api/tasks/{id}/move`).
- Click a card to edit its title, description, priority, due date, or column.
- "+ New task" opens the same editor for creating a task from scratch.
- Overdue tasks are flagged in the card footer.
