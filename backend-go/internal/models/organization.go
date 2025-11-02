package models

import (
	"time"

	"gorm.io/gorm"
)

// Organization represents an organization in the system
type Organization struct {
	ID          uint      `json:"id" gorm:"primaryKey"`
	Name        string    `json:"name" gorm:"not null"`
	Description string    `json:"description"`
	OwnerID     uint      `json:"owner_id"`
	IsActive    bool      `json:"is_active" gorm:"default:true"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`
	DeletedAt   gorm.DeletedAt `json:"-" gorm:"index"`

	// Relationships
	Owner    User      `json:"owner,omitempty" gorm:"foreignKey:OwnerID"`
	Projects []Project `json:"projects,omitempty" gorm:"foreignKey:OrgID"`
}

// OrganizationCreateRequest represents the request to create an organization
type OrganizationCreateRequest struct {
	Name        string `json:"name" validate:"required,min=2"`
	Description string `json:"description"`
	OwnerID     uint   `json:"owner_id" validate:"required"`
}

// OrganizationUpdateRequest represents the request to update an organization
type OrganizationUpdateRequest struct {
	Name        *string `json:"name,omitempty"`
	Description *string `json:"description,omitempty"`
	IsActive    *bool   `json:"is_active,omitempty"`
}