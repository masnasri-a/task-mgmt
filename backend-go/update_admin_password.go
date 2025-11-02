package main

import (
	"log"

	"task-management-backend/internal/config"
	"task-management-backend/internal/database"
	"task-management-backend/internal/models"

	"golang.org/x/crypto/bcrypt"
)

func main() {
	// Load configuration
	cfg := config.LoadConfig()

	// Initialize database
	database.InitDatabase(cfg)

	// Get database instance
	db := database.GetDB()

	// Hash baru untuk password admin123
	newHash, err := bcrypt.GenerateFromPassword([]byte("admin123"), bcrypt.DefaultCost)
	if err != nil {
		log.Fatal("Failed to generate hash:", err)
	}

	// Update password untuk admin user
	result := db.Model(&models.User{}).Where("email = ?", "admin@protasks.com").Update("password_hash", string(newHash))
	if result.Error != nil {
		log.Fatal("Failed to update admin password:", result.Error)
	}

	if result.RowsAffected == 0 {
		log.Println("No admin user found to update")
	} else {
		log.Printf("✅ Admin password updated successfully! (%d rows affected)", result.RowsAffected)
		log.Println("You can now login with: admin@protasks.com / admin123")
	}
}