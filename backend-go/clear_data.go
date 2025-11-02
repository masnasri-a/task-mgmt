package main

import (
	"log"

	"task-management-backend/internal/config"
	"task-management-backend/internal/database"
	"task-management-backend/internal/models"
)

func main() {
	// Load configuration
	cfg := config.LoadConfig()

	// Initialize database
	database.InitDatabase(cfg)

	// Get database instance
	db := database.GetDB()

	// Delete all existing data to allow fresh seeding
	log.Println("🗑️ Clearing existing data...")
	
	// Delete in reverse order due to foreign key constraints
	db.Unscoped().Delete(&models.Comment{}, "1=1")
	db.Unscoped().Delete(&models.Task{}, "1=1")
	db.Unscoped().Delete(&models.Project{}, "1=1")
	db.Unscoped().Delete(&models.Organization{}, "1=1")
	db.Unscoped().Delete(&models.User{}, "1=1")
	db.Unscoped().Delete(&models.AuditLog{}, "1=1")

	log.Println("✅ All data cleared. Now run seed command.")
}