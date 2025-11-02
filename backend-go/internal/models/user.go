package models

import (
	"time"

	"gorm.io/gorm"
)

// UserRole represents user roles in the system
type UserRole string

const (
	SuperAdmin UserRole = "super_admin"
	OrgAdmin   UserRole = "org_admin"
	Member     UserRole = "member"
	Viewer     UserRole = "viewer"
)

// User represents a user in the system
type User struct {
	ID           uint      `json:"id" gorm:"primaryKey"`
	Name         string    `json:"name" gorm:"not null"`
	Email        string    `json:"email" gorm:"uniqueIndex;not null"`
	PasswordHash string    `json:"-" gorm:"not null"`
	Role         UserRole  `json:"role" gorm:"default:member"`
	IsActive     bool      `json:"is_active" gorm:"default:true"`
	CreatedAt    time.Time `json:"created_at"`
	UpdatedAt    time.Time `json:"updated_at"`
	DeletedAt    gorm.DeletedAt `json:"-" gorm:"index"`

	// Relationships
	OwnedOrganizations []Organization `json:"owned_organizations,omitempty" gorm:"foreignKey:OwnerID"`
	AssignedTasks      []Task         `json:"assigned_tasks,omitempty" gorm:"foreignKey:AssigneeID"`
	CreatedTasks       []Task         `json:"created_tasks,omitempty" gorm:"foreignKey:CreatedBy"`
	Comments           []Comment      `json:"comments,omitempty"`
	AuditLogs          []AuditLog     `json:"audit_logs,omitempty"`
}

// UserCreateRequest represents the request to create a user
type UserCreateRequest struct {
	Name     string   `json:"name" validate:"required,min=2"`
	Email    string   `json:"email" validate:"required,email"`
	Password string   `json:"password" validate:"required,min=6"`
	Role     UserRole `json:"role" validate:"required"`
}

// UserUpdateRequest represents the request to update a user
type UserUpdateRequest struct {
	Name     *string   `json:"name,omitempty"`
	Email    *string   `json:"email,omitempty"`
	Role     *UserRole `json:"role,omitempty"`
	IsActive *bool     `json:"is_active,omitempty"`
}

// UserLoginRequest represents the login request
type UserLoginRequest struct {
	Email    string `json:"email" validate:"required,email"`
	Password string `json:"password" validate:"required"`
}

// UserResponse represents the user response (without sensitive data)
type UserResponse struct {
	ID        uint      `json:"id"`
	Name      string    `json:"name"`
	Email     string    `json:"email"`
	Role      UserRole  `json:"role"`
	IsActive  bool      `json:"is_active"`
	CreatedAt time.Time `json:"created_at"`
}