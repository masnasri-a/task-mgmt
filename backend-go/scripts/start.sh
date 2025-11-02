#!/bin/bash

echo "🚀 Starting Go backend with seed data..."

# Run the application with seed flag
./main seed

echo "✅ Database seeded! Starting server..."

# Start the server
./main