package main

import (
	"fmt"
	"log"
	"os"
	"os/signal"
	"syscall"

	"task-management-backend/internal/config"
	"task-management-backend/internal/database"
	"task-management-backend/internal/middleware"
	"task-management-backend/internal/redis"
	"task-management-backend/internal/routes"

	"github.com/gofiber/fiber/v2"
)

func main() {
	// Load configuration
	cfg := config.LoadConfig()

	// Initialize database
	database.InitDatabase(cfg)

	// Initialize Redis
	redis.InitRedis(cfg)

	// Create Fiber app
	app := fiber.New(fiber.Config{
		ErrorHandler: errorHandler,
	})

	// Setup middleware
	middleware.SetupMiddleware(app, cfg.AllowedOrigins)

	// Setup routes
	routes.SetupRoutes(app, cfg)

	// Check if seed flag is provided
	if len(os.Args) > 1 && os.Args[1] == "seed" {
		if err := database.SeedDatabase(); err != nil {
			log.Fatal("Failed to seed database:", err)
		}
		return
	}

	// Start server
	port := cfg.Port
	fmt.Printf("🚀 Server starting on port %s\n", port)
	fmt.Printf("📖 API Documentation: http://localhost:%s/\n", port)
	fmt.Printf("💾 Health Check: http://localhost:%s/health\n", port)

	// Graceful shutdown
	c := make(chan os.Signal, 1)
	signal.Notify(c, os.Interrupt, syscall.SIGTERM)

	go func() {
		<-c
		fmt.Println("\n🛑 Gracefully shutting down...")
		_ = app.Shutdown()
	}()

	// Start server
	if err := app.Listen(":" + port); err != nil {
		log.Fatal("Failed to start server:", err)
	}
}

// errorHandler handles errors globally
func errorHandler(c *fiber.Ctx, err error) error {
	code := fiber.StatusInternalServerError
	message := "Internal Server Error"

	if e, ok := err.(*fiber.Error); ok {
		code = e.Code
		message = e.Message
	}

	return c.Status(code).JSON(fiber.Map{
		"error":   "error",
		"message": message,
	})
}