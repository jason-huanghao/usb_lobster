#!/bin/bash

# Lobster Launcher Build Script
# Builds the complete application for production deployment

set -e

echo "🚀 Starting Lobster Launcher build process..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is required but not installed."
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is required but not installed."
    exit 1
fi

# Check if required directories exist
if [ ! -d "src" ] || [ ! -d "prisma" ]; then
    echo "❌ Required directories (src/, prisma/) not found."
    exit 1
fi

echo "📦 Installing dependencies..."
npm run install:all

echo "🔧 Running type checks..."
npm run type-check

echo "🧹 Linting code..."
npm run lint:fix

echo "🗃️  Generating Prisma client..."
npm run db:generate

echo "🗄️  Running database migrations..."
npm run db:migrate

echo "🏗️  Building backend TypeScript..."
npm run server:build

echo "🎨 Building frontend React app..."
npm run build

echo "✅ Build completed successfully!"
echo ""
echo "📋 Build Summary:"
echo "   - Backend: dist/ (TypeScript compiled)"
echo "   - Frontend: dist/ (React built)"
echo "   - Database: migrations applied"
echo "   - Prisma client: generated"
echo ""
echo "🚀 To start the production server:"
echo "   npm run prod:start"
echo ""
echo "🔗 Frontend will be available at: http://localhost:3000"
echo "🔗 Backend API will be available at: http://localhost:3000/api"