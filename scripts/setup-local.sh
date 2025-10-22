#!/bin/bash

# Local development setup script (TypeScript + Serverless)
# Sets up the local environment for development

set -e

echo "========================================="
echo "File Metadata Service - Local Setup"
echo "TypeScript + 100% Serverless"
echo "========================================="

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "Error: Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

echo "Node.js version: $(node --version)"
echo "npm version: $(npm --version)"

# Install root dependencies
echo ""
echo "Installing root dependencies..."
npm install

# Install Lambda dependencies
echo ""
echo "Installing Lambda function dependencies..."

cd lambda/uploadHandler
echo "  - uploadHandler..."
npm install
cd ../..

cd lambda/metadataHandler
echo "  - metadataHandler..."
npm install
cd ../..

cd lambda/metadataExtractor
echo "  - metadataExtractor..."
npm install
cd ../..

echo ""
echo "========================================="
echo "Setup completed successfully!"
echo ""
echo "Next steps:"
echo "1. Configure AWS credentials: aws configure"
echo "2. Deploy to AWS: npm run deploy:guided"
echo "3. Test API using outputted endpoints"
echo ""
echo "Commands:"
echo "  npm run build          - Build TypeScript"
echo "  npm run deploy:guided  - Deploy with prompts"
echo "  npm run deploy         - Deploy with saved config"
echo "  npm run lint           - Lint TypeScript code"
echo "  npm run format         - Format code with Prettier"
echo "========================================="
