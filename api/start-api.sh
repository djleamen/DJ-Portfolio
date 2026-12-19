#!/bin/bash

# Script to run Azure Functions API with Node 20
# This ensures compatibility with Azure Functions v4

echo "🔧 Starting API with Node.js 20..."

# Use Node 20 from Homebrew
export PATH="/opt/homebrew/opt/node@20/bin:$PATH"

# Verify Node version
NODE_VERSION=$(node --version)
echo "✅ Using Node.js $NODE_VERSION"

# Start the API
cd "$(dirname "$0")"
npm start
