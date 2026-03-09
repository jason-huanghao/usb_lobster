#!/bin/bash
# Lobster Launcher Unix Fallback Shell Script

echo "Starting Lobster Launcher..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "ERROR: Node.js is not installed."
    echo "Please install Node.js from https://nodejs.org/"
    read -p "Press Enter to exit..."
    exit 1
fi

# Check if we have the necessary dependencies
if [ ! -d "node_modules" ]; then
    echo "Installing dependencies..."
    npm install
fi

# Detect system configuration
echo "Detecting system configuration..."
node -e "console.log('System detection not available in shell fallback')" 2>/dev/null || true

# Start the server
echo "Starting server on http://localhost:3000"
echo "Please open your web browser and navigate to http://localhost:3000"
echo "Press Ctrl+C to stop the server"
echo ""

node server.js

read -p "Press Enter to exit..."