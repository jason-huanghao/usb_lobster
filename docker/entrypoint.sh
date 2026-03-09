#!/bin/bash

# Docker entrypoint script
# Sets up environment and starts the application

set -e

echo "🚀 Starting Lobster Launcher in Docker..."

# Wait for database if using external database
if [ ! -z "$DATABASE_URL" ] && [[ "$DATABASE_URL" == *"postgresql://"* ]]; then
    echo "🔍 Waiting for database..."
    node -e "
    const { Client } = require('pg');
    const client = new Client({ connectionString: process.env.DATABASE_URL });
    client.connect();
    client.query('SELECT 1').then(() => {
        console.log('✅ Database is ready');
        process.exit(0);
    }).catch(err => {
        console.log('❌ Database connection failed:', err.message);
        process.exit(1);
    });
    "
fi

# Run database migrations if needed
if [ "$NODE_ENV" = "production" ] && [ ! -z "$DATABASE_URL" ]; then
    echo "🗄️  Running database migrations..."
    npx prisma migrate deploy
fi

echo "✅ Docker setup complete"