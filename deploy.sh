#!/bin/bash

# Lobster Launcher Deployment Script
# Handles deployment to different environments

set -e

ENVIRONMENT=${1:-production}
PORT=${2:-3000}

echo "🚀 Deploying Lobster Launcher to $ENVIRONMENT environment..."

# Function to check if port is available
check_port() {
    if lsof -Pi :$PORT -sTCP:LISTEN -t >/dev/null ; then
        echo "❌ Port $PORT is already in use. Please choose a different port or stop the service."
        exit 1
    fi
}

# Function to setup environment
setup_environment() {
    echo "🔧 Setting up $ENVIRONMENT environment..."
    
    # Create necessary directories
    mkdir -p logs data
    
    # Set environment variables
    export NODE_ENV=$ENVIRONMENT
    export PORT=$PORT
    
    if [ "$ENVIRONMENT" = "production" ]; then
        export DATABASE_URL="${DATABASE_URL:-postgresql://localhost:5432/lobster_launcher}"
        export JWT_SECRET="${JWT_SECRET:-$(openssl rand -base64 32)}"
        export FRONTEND_URL="http://localhost:$PORT"
    else
        export DATABASE_URL="${DATABASE_URL:-postgresql://localhost:5432/lobster_launcher_dev}"
        export JWT_SECRET="${JWT_SECRET:-development-secret-key}"
        export FRONTEND_URL="http://localhost:$PORT"
    fi
    
    echo "✅ Environment setup complete"
}

# Function to start services
start_services() {
    echo "🚀 Starting services..."
    
    if [ "$ENVIRONMENT" = "production" ]; then
        echo "🏗️  Building application..."
        npm run prod:build
        
        echo "🚀 Starting production server..."
        npm run prod:start
    else
        echo "🚀 Starting development server..."
        npm run dev:full
    fi
}

# Function to stop services
stop_services() {
    echo "🛑 Stopping services..."
    
    # Find and kill processes
    pkill -f "node.*lobster" || true
    pkill -f "ts-node-dev.*lobster" || true
    pkill -f "vite.*lobster" || true
    
    echo "✅ Services stopped"
}

# Function to check health
check_health() {
    echo "🔍 Checking service health..."
    
    for i in {1..30}; do
        if curl -s http://localhost:$PORT/health > /dev/null; then
            echo "✅ Service is healthy!"
            return 0
        fi
        echo "⏳ Waiting for service to start... ($i/30)"
        sleep 2
    done
    
    echo "❌ Service failed to start"
    return 1
}

# Main deployment logic
case "$1" in
    "setup")
        setup_environment
        ;;
    "start")
        check_port
        setup_environment
        start_services
        check_health
        ;;
    "stop")
        stop_services
        ;;
    "restart")
        stop_services
        sleep 2
        check_port
        setup_environment
        start_services
        check_health
        ;;
    "health")
        check_health
        ;;
    *)
        echo "Usage: $0 {setup|start|stop|restart|health} [environment] [port]"
        echo "Examples:"
        echo "  $0 start production 3000"
        echo "  $0 start development 3001"
        echo "  $0 stop"
        exit 1
        ;;
esac