#!/bin/bash

# Go Task Management Development Scripts
# Usage: ./scripts/dev-go.sh [command]

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Helper functions
print_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

print_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

# Check if Docker is running
check_docker() {
    if ! docker info > /dev/null 2>&1; then
        print_error "Docker is not running. Please start Docker first."
        exit 1
    fi
}

# Development commands
case "$1" in
    "start")
        print_info "Starting ProTasks with Go backend..."
        check_docker
        docker-compose up -d
        print_success "Services started! Frontend: http://localhost:3000, Backend: http://localhost:8000"
        ;;
    
    "stop")
        print_info "Stopping ProTasks services..."
        docker-compose down
        print_success "Services stopped!"
        ;;
    
    "restart")
        print_info "Restarting ProTasks services..."
        docker-compose restart
        print_success "Services restarted!"
        ;;
    
    "logs")
        print_info "Showing logs for all services..."
        docker-compose logs -f
        ;;
    
    "logs-backend")
        print_info "Showing Go backend logs..."
        docker-compose logs -f backend
        ;;
    
    "logs-frontend")
        print_info "Showing frontend logs..."
        docker-compose logs -f frontend
        ;;
    
    "build")
        print_info "Building all services..."
        docker-compose build
        print_success "Build completed!"
        ;;
    
    "seed")
        print_info "Seeding database with demo data..."
        docker-compose exec backend ./main seed
        print_success "Database seeded!"
        ;;
    
    "shell-backend")
        print_info "Opening Go backend shell..."
        docker-compose exec backend sh
        ;;
    
    "shell-frontend")
        print_info "Opening frontend shell..."
        docker-compose exec frontend sh
        ;;
    
    "shell-db")
        print_info "Opening database shell..."
        docker-compose exec db psql -U admin -d taskdb
        ;;
    
    "go-mod")
        print_info "Running go mod tidy..."
        cd backend-go && go mod tidy
        print_success "Go modules updated!"
        ;;
    
    "go-run")
        print_info "Running Go backend locally..."
        cd backend-go && go run cmd/server/main.go
        ;;
    
    "go-build")
        print_info "Building Go backend..."
        cd backend-go && go build -o bin/server cmd/server/main.go
        print_success "Go backend built successfully!"
        ;;
    
    "test-backend")
        print_info "Running backend tests..."
        cd backend-go && go test ./...
        ;;
    
    "test-frontend")
        print_info "Running frontend tests..."
        docker-compose exec frontend npm test
        ;;
    
    "clean")
        print_warning "This will remove all containers, images, and volumes. Are you sure? (y/N)"
        read -r response
        if [[ "$response" =~ ^([yY][eE][sS]|[yY])$ ]]; then
            print_info "Cleaning up Docker resources..."
            docker-compose down -v --rmi all
            docker system prune -f
            print_success "Cleanup completed!"
        else
            print_info "Cleanup cancelled."
        fi
        ;;
    
    "status")
        print_info "Checking service status..."
        docker-compose ps
        ;;
    
    "help"|*)
        echo -e "${BLUE}ProTasks Go Development Scripts${NC}"
        echo ""
        echo "Usage: ./scripts/dev-go.sh [command]"
        echo ""
        echo "Available commands:"
        echo ""
        echo -e "${YELLOW}Service Management:${NC}"
        echo "  start              Start all services with Docker Compose"
        echo "  stop               Stop all services"
        echo "  restart            Restart all services"
        echo "  status             Show service status"
        echo "  build              Build all Docker images"
        echo ""
        echo -e "${YELLOW}Database:${NC}"
        echo "  seed               Seed database with demo data"
        echo "  shell-db           Open database shell"
        echo ""
        echo -e "${YELLOW}Development:${NC}"
        echo "  logs               Show logs for all services"
        echo "  logs-backend       Show backend logs only"
        echo "  logs-frontend      Show frontend logs only"
        echo "  shell-backend      Open backend container shell"
        echo "  shell-frontend     Open frontend container shell"
        echo ""
        echo -e "${YELLOW}Go Specific:${NC}"
        echo "  go-mod             Run go mod tidy"
        echo "  go-run             Run Go backend locally"
        echo "  go-build           Build Go backend binary"
        echo ""
        echo -e "${YELLOW}Testing:${NC}"
        echo "  test-backend       Run backend tests"
        echo "  test-frontend      Run frontend tests"
        echo ""
        echo -e "${YELLOW}Maintenance:${NC}"
        echo "  clean              Remove all Docker resources (DESTRUCTIVE)"
        echo "  help               Show this help message"
        echo ""
        echo -e "${GREEN}Example usage:${NC}"
        echo "  ./scripts/dev-go.sh start     # Start development environment"
        echo "  ./scripts/dev-go.sh seed      # Add demo data"
        echo "  ./scripts/dev-go.sh logs      # View logs"
        echo ""
        ;;
esac