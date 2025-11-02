package routes

import (
	"task-management-backend/internal/config"
	"task-management-backend/internal/handlers"
	"task-management-backend/internal/middleware"

	"github.com/gofiber/fiber/v2"
)

// SetupRoutes sets up all routes for the application
func SetupRoutes(app *fiber.App, cfg *config.Config) {
	// Create handlers
	authHandler := handlers.NewAuthHandler(cfg)
	userHandler := handlers.NewUserHandler()
	taskHandler := handlers.NewTaskHandler()
	organizationHandler := handlers.NewOrganizationHandler()
	projectHandler := handlers.NewProjectHandler()

	// Health check
	app.Get("/", func(c *fiber.Ctx) error {
		return c.JSON(fiber.Map{
			"message": "Task Management API is running!",
			"version": "1.0.0",
		})
	})

	app.Get("/health", func(c *fiber.Ctx) error {
		return c.JSON(fiber.Map{
			"status": "healthy",
		})
	})

	// API v1 routes
	api := app.Group("/api/v1")

	// Auth routes (public)
	auth := api.Group("/auth")
	auth.Post("/login", authHandler.Login)
	auth.Post("/refresh", authHandler.RefreshToken)

	// Protected routes (require authentication)
	protected := api.Use(middleware.JWTMiddleware(cfg))

	// User routes
	users := protected.Group("/users")
	users.Get("/", middleware.RequireSuperAdmin(), userHandler.GetUsers)
	users.Post("/", middleware.RequireSuperAdmin(), userHandler.CreateUser)
	users.Get("/me", userHandler.GetCurrentUser)
	users.Put("/:id", middleware.RequireSuperAdmin(), userHandler.UpdateUser)
	users.Delete("/:id", middleware.RequireSuperAdmin(), userHandler.DeleteUser)

	// Organization routes
	organizations := protected.Group("/organizations")
	organizations.Get("/", organizationHandler.GetOrganizations)
	organizations.Post("/", middleware.RequireSuperAdmin(), organizationHandler.CreateOrganization)
	organizations.Get("/:id", organizationHandler.GetOrganization)
	organizations.Put("/:id", middleware.RequireSuperAdmin(), organizationHandler.UpdateOrganization)
	organizations.Delete("/:id", middleware.RequireSuperAdmin(), organizationHandler.DeleteOrganization)

	// Project routes
	projects := protected.Group("/projects")
	projects.Get("/", projectHandler.GetProjects)
	projects.Post("/", projectHandler.CreateProject)
	projects.Get("/:id", projectHandler.GetProject)
	projects.Put("/:id", projectHandler.UpdateProject)
	projects.Delete("/:id", projectHandler.DeleteProject)
	projects.Get("/organization/:orgId", projectHandler.GetProjectsByOrganization)

	// Task routes
	tasks := protected.Group("/tasks")
	tasks.Get("/", taskHandler.GetTasks)
	tasks.Post("/", taskHandler.CreateTask)
	tasks.Get("/:id", taskHandler.GetTask)
	tasks.Put("/:id", taskHandler.UpdateTask)
	tasks.Delete("/:id", taskHandler.DeleteTask)
}