package models

import (
	"time"

	"gorm.io/gorm"
)

// Project represents a project in the system
type Project struct {
	ID          uint      `json:"id" gorm:"primaryKey"`
	Name        string    `json:"name" gorm:"not null"`
	Description string    `json:"description"`
	OrgID       uint      `json:"org_id"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`
	DeletedAt   gorm.DeletedAt `json:"-" gorm:"index"`

	// Relationships
	Organization Organization `json:"organization,omitempty" gorm:"foreignKey:OrgID"`
	Tasks        []Task       `json:"tasks,omitempty" gorm:"foreignKey:ProjectID"`
}

// ProjectCreateRequest represents the request to create a project
type ProjectCreateRequest struct {
	Name        string `json:"name" validate:"required,min=2"`
	Description string `json:"description"`
	OrgID       uint   `json:"org_id" validate:"required"`
}

// ProjectUpdateRequest represents the request to update a project
type ProjectUpdateRequest struct {
	Name        *string `json:"name,omitempty"`
	Description *string `json:"description,omitempty"`
}