package handlers

import (
	"strconv"
	"task-management-backend/internal/database"
	"task-management-backend/internal/models"

	"github.com/gofiber/fiber/v2"
)

type OrganizationHandler struct{}

func NewOrganizationHandler() *OrganizationHandler {
	return &OrganizationHandler{}
}

// GetOrganizations retrieves all organizations
func (h *OrganizationHandler) GetOrganizations(c *fiber.Ctx) error {
	var organizations []models.Organization
	
	if err := database.DB.Preload("Owner").Preload("Projects").Find(&organizations).Error; err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(models.ErrorResponse{
			Error:   "error",
			Message: "Failed to fetch organizations",
		})
	}

	return c.JSON(models.SuccessResponse{
		Message: "Organizations retrieved successfully",
		Data:    organizations,
	})
}

// GetOrganization retrieves a single organization by ID
func (h *OrganizationHandler) GetOrganization(c *fiber.Ctx) error {
	id, err := strconv.ParseUint(c.Params("id"), 10, 32)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(models.ErrorResponse{
			Error:   "error",
			Message: "Invalid organization ID",
		})
	}

	var organization models.Organization
	if err := database.DB.Preload("Owner").Preload("Projects").First(&organization, id).Error; err != nil {
		return c.Status(fiber.StatusNotFound).JSON(models.ErrorResponse{
			Error:   "error",
			Message: "Organization not found",
		})
	}

	return c.JSON(models.SuccessResponse{
		Message: "Organization retrieved successfully",
		Data:    organization,
	})
}

// CreateOrganization creates a new organization
func (h *OrganizationHandler) CreateOrganization(c *fiber.Ctx) error {
	var req models.OrganizationCreateRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(models.ErrorResponse{
			Error:   "error",
			Message: "Invalid request body",
		})
	}

	organization := models.Organization{
		Name:        req.Name,
		Description: req.Description,
		OwnerID:     req.OwnerID,
		IsActive:    true,
	}

	if err := database.DB.Create(&organization).Error; err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(models.ErrorResponse{
			Error:   "error",
			Message: "Failed to create organization",
		})
	}

	// Preload relationships
	database.DB.Preload("Owner").First(&organization, organization.ID)

	return c.Status(fiber.StatusCreated).JSON(models.SuccessResponse{
		Message: "Organization created successfully",
		Data:    organization,
	})
}

// UpdateOrganization updates an existing organization
func (h *OrganizationHandler) UpdateOrganization(c *fiber.Ctx) error {
	id, err := strconv.ParseUint(c.Params("id"), 10, 32)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(models.ErrorResponse{
			Error:   "error",
			Message: "Invalid organization ID",
		})
	}

	var req models.OrganizationUpdateRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(models.ErrorResponse{
			Error:   "error",
			Message: "Invalid request body",
		})
	}

	var organization models.Organization
	if err := database.DB.First(&organization, id).Error; err != nil {
		return c.Status(fiber.StatusNotFound).JSON(models.ErrorResponse{
			Error:   "error",
			Message: "Organization not found",
		})
	}

	// Update fields if provided
	if req.Name != nil {
		organization.Name = *req.Name
	}
	if req.Description != nil {
		organization.Description = *req.Description
	}
	if req.IsActive != nil {
		organization.IsActive = *req.IsActive
	}

	if err := database.DB.Save(&organization).Error; err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(models.ErrorResponse{
			Error:   "error",
			Message: "Failed to update organization",
		})
	}

	// Preload relationships
	database.DB.Preload("Owner").Preload("Projects").First(&organization, organization.ID)

	return c.JSON(models.SuccessResponse{
		Message: "Organization updated successfully",
		Data:    organization,
	})
}

// DeleteOrganization deletes an organization
func (h *OrganizationHandler) DeleteOrganization(c *fiber.Ctx) error {
	id, err := strconv.ParseUint(c.Params("id"), 10, 32)
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(models.ErrorResponse{
			Error:   "error",
			Message: "Invalid organization ID",
		})
	}

	var organization models.Organization
	if err := database.DB.First(&organization, id).Error; err != nil {
		return c.Status(fiber.StatusNotFound).JSON(models.ErrorResponse{
			Error:   "error",
			Message: "Organization not found",
		})
	}

	if err := database.DB.Delete(&organization).Error; err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(models.ErrorResponse{
			Error:   "error",
			Message: "Failed to delete organization",
		})
	}

	return c.JSON(models.SuccessResponse{
		Message: "Organization deleted successfully",
		Data:    nil,
	})
}