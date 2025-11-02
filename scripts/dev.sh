#!/bin/bash

# ProTasks Development Scripts
# Usage: ./scripts/dev.sh [command]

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
        print_info "Starting ProTasks development environment..."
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
        print_info "Showing backend logs..."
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
        docker-compose exec backend python seed_db.py
        print_success "Database seeded!"
        ;;
    
    "migrate")
        print_info "Running database migrations..."
        docker-compose exec backend alembic upgrade head
        print_success "Migrations completed!"
        ;;
    
    "shell-backend")
        print_info "Opening backend shell..."
        docker-compose exec backend bash
        ;;
    
    "shell-frontend")
        print_info "Opening frontend shell..."
        docker-compose exec frontend sh
        ;;
    
    "shell-db")
        print_info "Opening database shell..."
        docker-compose exec db psql -U admin -d taskdb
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
    
    "test-backend")
        print_info "Running backend tests..."
        docker-compose exec backend pytest tests/
        ;;
    
    "test-frontend")
        print_info "Running frontend tests..."
        docker-compose exec frontend npm test
        ;;
    
    "install-backend")
        print_info "Installing backend dependencies..."
        cd backend
        python -m venv venv
        source venv/bin/activate
        pip install -r requirements.txt
        print_success "Backend dependencies installed!"
        ;;
    
    "install-frontend")
        print_info "Installing frontend dependencies..."
        cd frontend
        npm install
        print_success "Frontend dependencies installed!"
        ;;
    
    "status")
        print_info "Checking service status..."
        docker-compose ps
        ;;
    
    "help"|*)
        echo -e "${BLUE}ProTasks Development Scripts${NC}"
        echo ""
        echo "Usage: ./scripts/dev.sh [command]"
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
        echo "  migrate            Run database migrations"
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
        echo -e "${YELLOW}Testing:${NC}"
        echo "  test-backend       Run backend tests"
        echo "  test-frontend      Run frontend tests"
        echo ""
        echo -e "${YELLOW}Local Development:${NC}"
        echo "  install-backend    Install backend dependencies locally"
        echo "  install-frontend   Install frontend dependencies locally"
        echo ""
        echo -e "${YELLOW}Maintenance:${NC}"
        echo "  clean              Remove all Docker resources (DESTRUCTIVE)"
        echo "  help               Show this help message"
        echo ""
        echo -e "${GREEN}Example usage:${NC}"
        echo "  ./scripts/dev.sh start     # Start development environment"
        echo "  ./scripts/dev.sh seed      # Add demo data"
        echo "  ./scripts/dev.sh logs      # View logs"
        echo ""
        ;;
esac