package handlers

import (
	"strconv"
	"task-management-backend/internal/database"
	"task-management-backend/internal/models"

	"github.com/gofiber/fiber/v2"
)

type ProjectHandler struct{}

func NewProjectHandler() *ProjectHandler {
	return &ProjectHandler{}
}

// GetProjects retrieves all projects
func (h *ProjectHandler) GetProjects(c *fiber.Ctx) error {
	var projects []models.Project
	
	if err := database.DB.Preload("Organization").Preload("Tasks").Find(&projects).Error; err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(models.ErrorResponse{
			Error:   "error",
			Message: "Failed to fetch projects",
		})
	}

	return c.JSON(models.SuccessResponse{
		Message: "Projects retrieved successfully",
		Data:    projects,
	})
}

// GetProject retrieves a single project by ID
func (h *ProjectHandler) GetProject(c *fiber.Ctx) error {
	id, err := strconv.ParseUint(c.Params("id"), 10, 32)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(models.ErrorResponse{
			Error:   "error",
			Message: "Invalid project ID",
		})
	}

	var project models.Project
	if err := database.DB.Preload("Organization").Preload("Tasks").First(&project, id).Error; err != nil {
		return c.Status(fiber.StatusNotFound).JSON(models.ErrorResponse{
			Error:   "error",
			Message: "Project not found",
		})
	}

	return c.JSON(models.SuccessResponse{
		Message: "Project retrieved successfully",
		Data:    project,
	})
}

// CreateProject creates a new project
func (h *ProjectHandler) CreateProject(c *fiber.Ctx) error {
	var req models.ProjectCreateRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(models.ErrorResponse{
			Error:   "error",
			Message: "Invalid request body",
		})
	}

	project := models.Project{
		Name:        req.Name,
		Description: req.Description,
		OrgID:       req.OrgID,
	}

	if err := database.DB.Create(&project).Error; err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(models.ErrorResponse{
			Error:   "error",
			Message: "Failed to create project",
		})
	}

	// Preload relationships
	database.DB.Preload("Organization").First(&project, project.ID)

	return c.Status(fiber.StatusCreated).JSON(models.SuccessResponse{
		Message: "Project created successfully",
		Data:    project,
	})
}

// UpdateProject updates an existing project
func (h *ProjectHandler) UpdateProject(c *fiber.Ctx) error {
	id, err := strconv.ParseUint(c.Params("id"), 10, 32)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(models.ErrorResponse{
			Error:   "error",
			Message: "Invalid project ID",
		})
	}

	var req models.ProjectUpdateRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(models.ErrorResponse{
			Error:   "error",
			Message: "Invalid request body",
		})
	}

	var project models.Project
	if err := database.DB.First(&project, id).Error; err != nil {
		return c.Status(fiber.StatusNotFound).JSON(models.ErrorResponse{
			Error:   "error",
			Message: "Project not found",
		})
	}

	// Update fields if provided
	if req.Name != nil {
		project.Name = *req.Name
	}
	if req.Description != nil {
		project.Description = *req.Description
	}

	if err := database.DB.Save(&project).Error; err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(models.ErrorResponse{
			Error:   "error",
			Message: "Failed to update project",
		})
	}

	// Preload relationships
	database.DB.Preload("Organization").Preload("Tasks").First(&project, project.ID)

	return c.JSON(models.SuccessResponse{
		Message: "Project updated successfully",
		Data:    project,
	})
}

// DeleteProject deletes a project
func (h *ProjectHandler) DeleteProject(c *fiber.Ctx) error {
	id, err := strconv.ParseUint(c.Params("id"), 10, 32)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(models.ErrorResponse{
			Error:   "error",
			Message: "Invalid project ID",
		})
	}

	var project models.Project
	if err := database.DB.First(&project, id).Error; err != nil {
		return c.Status(fiber.StatusNotFound).JSON(models.ErrorResponse{
			Error:   "error",
			Message: "Project not found",
		})
	}

	if err := database.DB.Delete(&project).Error; err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(models.ErrorResponse{
			Error:   "error",
			Message: "Failed to delete project",
		})
	}

	return c.JSON(models.SuccessResponse{
		Message: "Project deleted successfully",
		Data:    nil,
	})
}

// GetProjectsByOrganization retrieves all projects for a specific organization
func (h *ProjectHandler) GetProjectsByOrganization(c *fiber.Ctx) error {
	orgID, err := strconv.ParseUint(c.Params("orgId"), 10, 32)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(models.ErrorResponse{
			Error:   "error",
			Message: "Invalid organization ID",
		})
	}

	var projects []models.Project
	if err := database.DB.Where("organization_id = ?", orgID).Preload("Organization").Preload("Tasks").Find(&projects).Error; err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(models.ErrorResponse{
			Error:   "error",
			Message: "Failed to fetch projects",
		})
	}

	return c.JSON(models.SuccessResponse{
		Message: "Projects retrieved successfully",
		Data:    projects,
	})
}