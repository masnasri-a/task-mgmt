# 🚀 ProTasks Go Backend

High-performance backend API built with **Go + Fiber** for the ProTasks task management platform.

## 🛠️ Tech Stack

- **Go 1.21** - Modern, fast, and efficient
- **Fiber v2** - Express-inspired web framework
- **GORM** - Feature-rich ORM for Go
- **PostgreSQL 15** - Robust relational database
- **Redis 7** - In-memory caching
- **JWT** - Secure authentication
- **Docker** - Containerization

## 🏗️ Project Structure

```
backend-go/
├── cmd/
│   └── server/
│       └── main.go              # Application entry point
├── internal/
│   ├── auth/                    # Authentication utilities
│   ├── config/                  # Configuration management
│   ├── database/                # Database connection & migrations
│   ├── handlers/                # HTTP handlers/controllers
│   ├── middleware/              # Custom middleware
│   ├── models/                  # Data models & schemas
│   ├── redis/                   # Redis client
│   └── routes/                  # Route definitions
├── scripts/
│   └── start.sh                 # Startup script
├── go.mod                       # Go modules
├── go.sum                       # Go modules checksum
├── Dockerfile                   # Docker configuration
└── .env                         # Environment variables
```

## 🚀 Quick Start

### Prerequisites
- Go 1.21+
- PostgreSQL 15+
- Redis 7+
- Docker & Docker Compose (optional)

### 1. Local Development

```bash
# Clone and navigate to Go backend
cd backend-go

# Install dependencies
go mod download

# Copy environment file
cp .env.example .env

# Run database migrations and seed data
go run cmd/server/main.go seed

# Start the server
go run cmd/server/main.go
```

### 2. Docker Development

```bash
# From project root
./scripts/dev-go.sh start

# Seed database
./scripts/dev-go.sh seed

# View logs
./scripts/dev-go.sh logs-backend
```

## 🔐 API Endpoints

### Authentication
```
POST   /api/v1/auth/login      # User login
POST   /api/v1/auth/refresh    # Refresh token
```

### Users
```
GET    /api/v1/users           # List users (admin only)
POST   /api/v1/users           # Create user (admin only)
GET    /api/v1/users/me        # Current user info
PUT    /api/v1/users/:id       # Update user (admin only)
DELETE /api/v1/users/:id       # Delete user (admin only)
```

### Tasks
```
GET    /api/v1/tasks           # List tasks
POST   /api/v1/tasks           # Create task
GET    /api/v1/tasks/:id       # Get task details
PUT    /api/v1/tasks/:id       # Update task
DELETE /api/v1/tasks/:id       # Delete task
```

### Query Parameters for Tasks
- `project_id` - Filter by project
- `status` - Filter by status (todo, in_progress, review, done)
- `assignee_id` - Filter by assignee

## 🔑 Authentication

The API uses JWT Bearer tokens for authentication:

```bash
# Login to get token
curl -X POST http://localhost:8000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@protasks.com","password":"admin123"}'

# Use token in subsequent requests
curl -X GET http://localhost:8000/api/v1/users/me \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## 🏢 User Roles & Permissions

| Role | Permissions |
|------|-------------|
| `super_admin` | Full system access, user management |
| `org_admin` | Organization management, team oversight |
| `member` | Create/edit tasks, project participation |
| `viewer` | Read-only access to assigned projects |

## 📊 Data Models

### User
```go
type User struct {
    ID           uint      `json:"id"`
    Name         string    `json:"name"`
    Email        string    `json:"email"`
    Role         UserRole  `json:"role"`
    IsActive     bool      `json:"is_active"`
    CreatedAt    time.Time `json:"created_at"`
}
```

### Task
```go
type Task struct {
    ID          uint         `json:"id"`
    Title       string       `json:"title"`
    Description string       `json:"description"`
    ProjectID   uint         `json:"project_id"`
    Status      TaskStatus   `json:"status"`
    Priority    TaskPriority `json:"priority"`
    DueDate     *time.Time   `json:"due_date"`
    AssigneeID  *uint        `json:"assignee_id"`
    CreatedBy   uint         `json:"created_by"`
    CreatedAt   time.Time    `json:"created_at"`
}
```

## 🔧 Configuration

Environment variables in `.env`:

```env
DATABASE_URL=postgres://admin:secret@localhost:5432/taskdb?sslmode=disable
REDIS_URL=redis://localhost:6379
JWT_SECRET=your-secret-key-change-in-production
JWT_EXPIRATION_HOURS=24
REFRESH_EXPIRATION_DAYS=7
PORT=8000
ALLOWED_ORIGINS=http://localhost:3000
```

## 🧪 Testing

```bash
# Run tests
go test ./...

# Run tests with coverage
go test -coverprofile=coverage.out ./...
go tool cover -html=coverage.out
```

## 📈 Performance Features

- **Fast Startup** - Typically under 100ms
- **Low Memory** - ~10-20MB baseline memory usage
- **High Throughput** - Fiber's performance optimizations
- **Connection Pooling** - GORM's built-in connection pooling
- **Redis Caching** - Optional caching layer
- **Graceful Shutdown** - Clean service termination

## 🐳 Docker

### Development
```bash
# Build image
docker build -t protasks-go-backend .

# Run container
docker run -p 8000:8000 protasks-go-backend
```

### Production
```bash
# Multi-stage build for smaller image
docker build -f Dockerfile.prod -t protasks-go-backend:prod .
```

## 📋 Development Commands

```bash
# Go specific commands
go mod tidy              # Update dependencies
go mod download          # Download dependencies
go build ./cmd/server    # Build binary
go run cmd/server/main.go # Run development server

# Development script shortcuts
./scripts/dev-go.sh go-mod    # Update modules
./scripts/dev-go.sh go-run    # Run locally
./scripts/dev-go.sh go-build  # Build binary
```

## 🚀 Deployment

### Binary Deployment
```bash
# Build for Linux
GOOS=linux GOARCH=amd64 go build -o protasks-server cmd/server/main.go

# Run on server
./protasks-server
```

### Docker Deployment
```bash
# Using docker-compose
docker-compose -f docker-compose.prod.yml up -d
```

## 🔍 Monitoring & Logging

- **Structured Logging** - JSON formatted logs
- **Request Logging** - HTTP request/response logging
- **Error Handling** - Centralized error handling
- **Health Checks** - `/health` endpoint for monitoring

## 🤝 Contributing

1. Follow Go coding standards
2. Write tests for new features
3. Update documentation
4. Use conventional commit messages

## 📚 Resources

- [Fiber Documentation](https://docs.gofiber.io/)
- [GORM Documentation](https://gorm.io/docs/)
- [Go Documentation](https://golang.org/doc/)

---

**Previous Python/FastAPI backend has been fully migrated to Go/Fiber for better performance and maintainability.**