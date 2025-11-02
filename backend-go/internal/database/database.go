package database

import (
	"fmt"
	"log"

	"task-management-backend/internal/config"
	"task-management-backend/internal/models"

	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

var DB *gorm.DB

// InitDatabase initializes the database connection
func InitDatabase(cfg *config.Config) {
	var err error
	
	DB, err = gorm.Open(postgres.Open(cfg.DatabaseURL), &gorm.Config{})
	if err != nil {
		log.Fatal("Failed to connect to database:", err)
	}

	log.Println("Database connected successfully")

	// Auto Migrate
	err = AutoMigrate()
	if err != nil {
		log.Fatal("Failed to migrate database:", err)
	}
}

// AutoMigrate runs database migrations
func AutoMigrate() error {
	return DB.AutoMigrate(
		&models.User{},
		&models.Organization{},
		&models.Project{},
		&models.Task{},
		&models.Comment{},
		&models.AuditLog{},
	)
}

// GetDB returns the database instance
func GetDB() *gorm.DB {
	return DB
}

// SeedDatabase seeds the database with initial data
func SeedDatabase() error {
	// Check if admin user already exists
	var existingUser models.User
	if err := DB.Where("email = ?", "admin@protasks.com").First(&existingUser).Error; err == nil {
		fmt.Println("Database already seeded")
		return nil
	}

	fmt.Println("🌱 Seeding database with initial data...")

	// Create users
	users := []models.User{
		{
			Name:         "System Admin",
			Email:        "admin@protasks.com",
			PasswordHash: "$2a$10$RBslOnCN7d0L1poc84ykTet37aA9RNPKwjuFnS80HX6idp1XHj84C", // password: admin123
			Role:         models.SuperAdmin,
			IsActive:     true,
		},
		{
			Name:         "John Doe",
			Email:        "john@protasks.com",
			PasswordHash: "$2a$10$RBslOnCN7d0L1poc84ykTet37aA9RNPKwjuFnS80HX6idp1XHj84C", // password: admin123 (sama untuk testing)
			Role:         models.OrgAdmin,
			IsActive:     true,
		},
		{
			Name:         "Jane Smith",
			Email:        "jane@protasks.com",
			PasswordHash: "$2a$10$RBslOnCN7d0L1poc84ykTet37aA9RNPKwjuFnS80HX6idp1XHj84C", // password: admin123 (sama untuk testing)
			Role:         models.Member,
			IsActive:     true,
		},
		{
			Name:         "Bob Wilson",
			Email:        "bob@protasks.com",
			PasswordHash: "$2a$10$RBslOnCN7d0L1poc84ykTet37aA9RNPKwjuFnS80HX6idp1XHj84C", // password: admin123 (sama untuk testing)
			Role:         models.Viewer,
			IsActive:     true,
		},
	}

	for i := range users {
		if err := DB.Create(&users[i]).Error; err != nil {
			return fmt.Errorf("failed to create user %s: %w", users[i].Email, err)
		}
	}

	// Create organizations (after users are created so we have valid IDs)
	organizations := []models.Organization{
		{
			Name:        "ProTasks Inc",
			Description: "Main company organization",
			OwnerID:     users[1].ID, // John Doe
			IsActive:    true,
		},
		{
			Name:        "Development Team",
			Description: "Software development organization",
			OwnerID:     users[1].ID, // John Doe
			IsActive:    true,
		},
	}

	for i := range organizations {
		if err := DB.Create(&organizations[i]).Error; err != nil {
			return fmt.Errorf("failed to create organization %s: %w", organizations[i].Name, err)
		}
	}

	// Create projects
	projects := []models.Project{
		{
			Name:        "Website Redesign",
			Description: "Complete redesign of the company website",
			OrgID:       organizations[0].ID,
		},
		{
			Name:        "Mobile App Development",
			Description: "Native mobile app for iOS and Android",
			OrgID:       organizations[0].ID,
		},
		{
			Name:        "API Documentation",
			Description: "Comprehensive API documentation",
			OrgID:       organizations[1].ID,
		},
	}

	for i := range projects {
		if err := DB.Create(&projects[i]).Error; err != nil {
			return fmt.Errorf("failed to create project %s: %w", projects[i].Name, err)
		}
	}

	// Create tasks
	tasks := []models.Task{
		{
			Title:       "Design System Research",
			Description: "Research and document design system requirements",
			ProjectID:   projects[0].ID,
			Status:      models.TaskTodo,
			Priority:    models.TaskHigh,
			AssigneeID:  &users[2].ID, // Jane Smith
			CreatedBy:   users[1].ID,  // John Doe
		},
		{
			Title:       "Homepage Wireframes",
			Description: "Create wireframes for the new homepage layout",
			ProjectID:   projects[0].ID,
			Status:      models.TaskInProgress,
			Priority:    models.TaskMedium,
			AssigneeID:  &users[2].ID, // Jane Smith
			CreatedBy:   users[1].ID,  // John Doe
		},
		{
			Title:       "Mobile UI Components",
			Description: "Design and implement reusable UI components",
			ProjectID:   projects[1].ID,
			Status:      models.TaskReview,
			Priority:    models.TaskHigh,
			AssigneeID:  &users[3].ID, // Bob Wilson
			CreatedBy:   users[1].ID,  // John Doe
		},
		{
			Title:       "User Authentication",
			Description: "Implement user login and registration",
			ProjectID:   projects[1].ID,
			Status:      models.TaskDone,
			Priority:    models.TaskHigh,
			AssigneeID:  &users[2].ID, // Jane Smith
			CreatedBy:   users[1].ID,  // John Doe
		},
		{
			Title:       "API Endpoint Documentation",
			Description: "Document all REST API endpoints",
			ProjectID:   projects[2].ID,
			Status:      models.TaskTodo,
			Priority:    models.TaskMedium,
			AssigneeID:  &users[3].ID, // Bob Wilson
			CreatedBy:   users[1].ID,  // John Doe
		},
		{
			Title:       "Authentication Guide",
			Description: "Write authentication and authorization guide",
			ProjectID:   projects[2].ID,
			Status:      models.TaskInProgress,
			Priority:    models.TaskLow,
			AssigneeID:  &users[2].ID, // Jane Smith
			CreatedBy:   users[1].ID,  // John Doe
		},
	}

	for i := range tasks {
		if err := DB.Create(&tasks[i]).Error; err != nil {
			return fmt.Errorf("failed to create task %s: %w", tasks[i].Title, err)
		}
	}

	fmt.Println("✅ Database seeded successfully!")
	fmt.Println("🔑 Login credentials:")
	fmt.Println("   Super Admin: admin@protasks.com / admin123")
	fmt.Println("   Org Admin: john@protasks.com / admin123")
	fmt.Println("   Member: jane@protasks.com / admin123")
	fmt.Println("   Viewer: bob@protasks.com / admin123")

	return nil
}