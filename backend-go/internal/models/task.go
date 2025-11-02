package models

import (
	"time"

	"gorm.io/gorm"
)

// TaskStatus represents task status
type TaskStatus string

const (
	TaskTodo       TaskStatus = "todo"
	TaskInProgress TaskStatus = "in_progress"
	TaskReview     TaskStatus = "review"
	TaskDone       TaskStatus = "done"
)

// TaskPriority represents task priority
type TaskPriority string

const (
	TaskLow    TaskPriority = "low"
	TaskMedium TaskPriority = "medium"
	TaskHigh   TaskPriority = "high"
)

// Task represents a task in the system
type Task struct {
	ID          uint          `json:"id" gorm:"primaryKey"`
	Title       string        `json:"title" gorm:"not null"`
	Description string        `json:"description"`
	ProjectID   uint          `json:"project_id"`
	Status      TaskStatus    `json:"status" gorm:"default:todo"`
	Priority    TaskPriority  `json:"priority" gorm:"default:medium"`
	DueDate     *time.Time    `json:"due_date"`
	AssigneeID  *uint         `json:"assignee_id"`
	CreatedBy   uint          `json:"created_by"`
	CreatedAt   time.Time     `json:"created_at"`
	UpdatedAt   time.Time     `json:"updated_at"`
	DeletedAt   gorm.DeletedAt `json:"-" gorm:"index"`

	// Relationships
	Project  Project   `json:"project,omitempty" gorm:"foreignKey:ProjectID"`
	Assignee *User     `json:"assignee,omitempty" gorm:"foreignKey:AssigneeID"`
	Creator  User      `json:"creator,omitempty" gorm:"foreignKey:CreatedBy"`
	Comments []Comment `json:"comments,omitempty" gorm:"foreignKey:TaskID"`
}

// TaskCreateRequest represents the request to create a task
type TaskCreateRequest struct {
	Title       string        `json:"title" validate:"required,min=2"`
	Description string        `json:"description"`
	ProjectID   uint          `json:"project_id" validate:"required"`
	Status      TaskStatus    `json:"status"`
	Priority    TaskPriority  `json:"priority"`
	DueDate     *time.Time    `json:"due_date"`
	AssigneeID  *uint         `json:"assignee_id"`
}

// TaskUpdateRequest represents the request to update a task
type TaskUpdateRequest struct {
	Title       *string       `json:"title,omitempty"`
	Description *string       `json:"description,omitempty"`
	Status      *TaskStatus   `json:"status,omitempty"`
	Priority    *TaskPriority `json:"priority,omitempty"`
	DueDate     *time.Time    `json:"due_date,omitempty"`
	AssigneeID  *uint         `json:"assignee_id,omitempty"`
}