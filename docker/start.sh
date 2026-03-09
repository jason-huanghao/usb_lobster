#!/bin/bash

# Docker start script
# Starts the application with proper signal handling

set -e

echo "🚀 Starting Lobster Launcher..."

# Set environment variables
export NODE_ENV=${NODE_ENV:-production}
export PORT=${PORT:-3000}

# Start the application with proper signal handling
exec dumb-init node dist/index.js