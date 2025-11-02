package handlers

import (
	"strconv"

	"task-management-backend/internal/database"
	"task-management-backend/internal/models"

	"github.com/gofiber/fiber/v2"
)

type TaskHandler struct{}

// NewTaskHandler creates a new task handler
func NewTaskHandler() *TaskHandler {
	return &TaskHandler{}
}

// GetTasks returns all tasks with optional filtering
func (h *TaskHandler) GetTasks(c *fiber.Ctx) error {
	db := database.GetDB()
	var tasks []models.Task

	query := db.Preload("Project").Preload("Assignee").Preload("Creator")

	// Filter by project if provided
	if projectID := c.Query("project_id"); projectID != "" {
		if id, err := strconv.ParseUint(projectID, 10, 32); err == nil {
			query = query.Where("project_id = ?", uint(id))
		}
	}

	// Filter by status if provided
	if status := c.Query("status"); status != "" {
		query = query.Where("status = ?", status)
	}

	// Filter by assignee if provided
	if assigneeID := c.Query("assignee_id"); assigneeID != "" {
		if id, err := strconv.ParseUint(assigneeID, 10, 32); err == nil {
			query = query.Where("assignee_id = ?", uint(id))
		}
	}

	if err := query.Find(&tasks).Error; err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(models.ErrorResponse{
			Error:   "internal_server_error",
			Message: "Failed to fetch tasks",
		})
	}

	return c.JSON(tasks)
}

// CreateTask creates a new task
func (h *TaskHandler) CreateTask(c *fiber.Ctx) error {
	var req models.TaskCreateRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(models.ErrorResponse{
			Error:   "bad_request",
			Message: "Invalid request body",
		})
	}

	currentUser := c.Locals("user").(*models.User)
	
	// Create task
	task := models.Task{
		Title:       req.Title,
		Description: req.Description,
		ProjectID:   req.ProjectID,
		Status:      req.Status,
		Priority:    req.Priority,
		DueDate:     req.DueDate,
		AssigneeID:  req.AssigneeID,
		CreatedBy:   currentUser.ID,
	}

	// Set default values if not provided
	if task.Status == "" {
		task.Status = models.TaskTodo
	}
	if task.Priority == "" {
		task.Priority = models.TaskMedium
	}

	db := database.GetDB()
	if err := db.Create(&task).Error; err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(models.ErrorResponse{
			Error:   "internal_server_error",
			Message: "Failed to create task",
		})
	}

	// Load relationships
	db.Preload("Project").Preload("Assignee").Preload("Creator").First(&task, task.ID)

	return c.Status(fiber.StatusCreated).JSON(task)
}

// GetTask returns a specific task
func (h *TaskHandler) GetTask(c *fiber.Ctx) error {
	taskID, err := strconv.ParseUint(c.Params("id"), 10, 32)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(models.ErrorResponse{
			Error:   "bad_request",
			Message: "Invalid task ID",
		})
	}

	db := database.GetDB()
	var task models.Task
	
	if err := db.Preload("Project").Preload("Assignee").Preload("Creator").Preload("Comments.User").Where("id = ?", uint(taskID)).First(&task).Error; err != nil {
		return c.Status(fiber.StatusNotFound).JSON(models.ErrorResponse{
			Error:   "not_found",
			Message: "Task not found",
		})
	}

	return c.JSON(task)
}

// UpdateTask updates a task
func (h *TaskHandler) UpdateTask(c *fiber.Ctx) error {
	taskID, err := strconv.ParseUint(c.Params("id"), 10, 32)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(models.ErrorResponse{
			Error:   "bad_request",
			Message: "Invalid task ID",
		})
	}

	var req models.TaskUpdateRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(models.ErrorResponse{
			Error:   "bad_request",
			Message: "Invalid request body",
		})
	}

	db := database.GetDB()
	var task models.Task
	
	if err := db.Where("id = ?", uint(taskID)).First(&task).Error; err != nil {
		return c.Status(fiber.StatusNotFound).JSON(models.ErrorResponse{
			Error:   "not_found",
			Message: "Task not found",
		})
	}

	// Update fields if provided
	if req.Title != nil {
		task.Title = *req.Title
	}
	if req.Description != nil {
		task.Description = *req.Description
	}
	if req.Status != nil {
		task.Status = *req.Status
	}
	if req.Priority != nil {
		task.Priority = *req.Priority
	}
	if req.DueDate != nil {
		task.DueDate = req.DueDate
	}
	if req.AssigneeID != nil {
		task.AssigneeID = req.AssigneeID
	}

	if err := db.Save(&task).Error; err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(models.ErrorResponse{
			Error:   "internal_server_error",
			Message: "Failed to update task",
		})
	}

	// Load relationships
	db.Preload("Project").Preload("Assignee").Preload("Creator").First(&task, task.ID)

	return c.JSON(task)
}

// DeleteTask deletes a task
func (h *TaskHandler) DeleteTask(c *fiber.Ctx) error {
	taskID, err := strconv.ParseUint(c.Params("id"), 10, 32)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(models.ErrorResponse{
			Error:   "bad_request",
			Message: "Invalid task ID",
		})
	}

	db := database.GetDB()
	
	if err := db.Delete(&models.Task{}, uint(taskID)).Error; err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(models.ErrorResponse{
			Error:   "internal_server_error",
			Message: "Failed to delete task",
		})
	}

	return c.JSON(models.SuccessResponse{
		Message: "Task deleted successfully",
	})
}