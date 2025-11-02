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

	// Check if admin user exists
	var user models.User
	result := db.Where("email = ?", "admin@protasks.com").First(&user)
	
	if result.Error != nil {
		log.Println("❌ Admin user not found, proceeding with seed...")
	} else {
		log.Printf("🔍 Found admin user with ID: %d", user.ID)
		log.Printf("🔍 Current password hash: %s", user.PasswordHash)
		
		// Delete admin user to force re-seeding
		db.Unscoped().Delete(&user)
		log.Println("🗑️ Admin user deleted")
	}
	
	// Now seed the database
	log.Println("🌱 Starting seeding process...")
	if err := database.SeedDatabase(); err != nil {
		log.Fatal("Failed to seed database:", err)
	}
}