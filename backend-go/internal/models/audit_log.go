package models

import (
	"encoding/json"
	"time"
)

// AuditLog represents an audit log entry
type AuditLog struct {
	ID         uint            `json:"id" gorm:"primaryKey"`
	UserID     uint            `json:"user_id"`
	Action     string          `json:"action" gorm:"not null"`
	TargetType string          `json:"target_type" gorm:"not null"`
	TargetID   *uint           `json:"target_id"`
	Metadata   json.RawMessage `json:"metadata" gorm:"type:jsonb"`
	Timestamp  time.Time       `json:"timestamp"`

	// Relationships
	User User `json:"user,omitempty" gorm:"foreignKey:UserID"`
}

// AuditLogCreateRequest represents the request to create an audit log
type AuditLogCreateRequest struct {
	UserID     uint            `json:"user_id" validate:"required"`
	Action     string          `json:"action" validate:"required"`
	TargetType string          `json:"target_type" validate:"required"`
	TargetID   *uint           `json:"target_id"`
	Metadata   json.RawMessage `json:"metadata"`
}