package models

import (
	"time"

	"gorm.io/gorm"
)

// Comment represents a comment on a task
type Comment struct {
	ID        uint      `json:"id" gorm:"primaryKey"`
	TaskID    uint      `json:"task_id"`
	UserID    uint      `json:"user_id"`
	Message   string    `json:"message" gorm:"not null"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
	DeletedAt gorm.DeletedAt `json:"-" gorm:"index"`

	// Relationships
	Task Task `json:"task,omitempty" gorm:"foreignKey:TaskID"`
	User User `json:"user,omitempty" gorm:"foreignKey:UserID"`
}

// CommentCreateRequest represents the request to create a comment
type CommentCreateRequest struct {
	TaskID  uint   `json:"task_id" validate:"required"`
	Message string `json:"message" validate:"required,min=1"`
}

// CommentUpdateRequest represents the request to update a comment
type CommentUpdateRequest struct {
	Message *string `json:"message,omitempty"`
}