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

	// Delete in correct order due to foreign key constraints
	log.Println("🗑️ Deleting all data in correct order...")
	
	db.Unscoped().Delete(&models.Comment{}, "1=1")
	log.Println("   - Comments deleted")
	
	db.Unscoped().Delete(&models.Task{}, "1=1") 
	log.Println("   - Tasks deleted")
	
	db.Unscoped().Delete(&models.Project{}, "1=1")
	log.Println("   - Projects deleted")
	
	db.Unscoped().Delete(&models.Organization{}, "1=1")
	log.Println("   - Organizations deleted")
	
	result := db.Unscoped().Delete(&models.User{}, "1=1")
	log.Printf("   - Users deleted (%d rows)", result.RowsAffected)
	
	db.Unscoped().Delete(&models.AuditLog{}, "1=1")
	log.Println("   - Audit logs deleted")
	
	// Now seed the database
	log.Println("🌱 Starting fresh seeding process...")
	if err := database.SeedDatabase(); err != nil {
		log.Fatal("Failed to seed database:", err)
	}
	
	log.Println("🎉 Database seeded successfully with correct passwords!")
}