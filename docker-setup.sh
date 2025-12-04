#!/bin/bash

# Docker Setup Script for Podium NIRD

echo "🏆 Podium NIRD - Docker Setup"
echo "================================"

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    echo "📝 Creating .env file from example..."
    cp .docker-compose.env.example .env
    echo "✅ .env file created. Please edit it to set your JWT_SECRET."
fi

# Ask user for mode
echo ""
echo "Select deployment mode:"
echo "1) Development (with hot reload)"
echo "2) Production"
read -p "Enter choice [1-2]: " choice

case $choice in
    1)
        echo "🚀 Starting development environment..."
        docker-compose -f docker-compose.dev.yml up --build
        ;;
    2)
        echo "🚀 Starting production environment..."
        docker-compose up --build -d
        echo ""
        echo "✅ Services started in background!"
        echo "📊 Frontend: http://localhost:5173"
        echo "🔧 Backend: http://localhost:5000"
        echo ""
        echo "To view logs: docker-compose logs -f"
        echo "To stop: docker-compose down"
        ;;
    *)
        echo "❌ Invalid choice"
        exit 1
        ;;
esac

